import { neon } from "@neondatabase/serverless"
import fs from "fs"
import path from "path"

const sql = neon(process.env.DATABASE_URL)

/**
 * Data Migration Runner
 * This script executes the SQL migration from the old schema to the new Spanish schema
 */

async function runMigration() {
  try {
    console.log("🚀 Starting database migration...")

    // Read the migration SQL file
    const migrationPath = path.join(process.cwd(), "scripts", "migrate_to_new_schema.sql")
    const migrationSQL = fs.readFileSync(migrationPath, "utf8")

    // Execute the migration
    console.log("📊 Executing migration script...")
    await sql.unsafe(migrationSQL)

    console.log("✅ Migration completed successfully!")

    // Get migration summary
    const summary = await sql`
      SELECT 
        'Migration Summary' as info,
        (SELECT COUNT(*) FROM tipo_sangre) as blood_types_migrated,
        (SELECT COUNT(*) FROM usuario) as users_migrated,
        (SELECT COUNT(*) FROM donante) as donors_migrated,
        (SELECT COUNT(*) FROM paciente) as patients_migrated,
        (SELECT COUNT(*) FROM banco) as blood_banks_migrated,
        (SELECT COUNT(*) FROM unidad_sangre) as blood_units_migrated,
        (SELECT COUNT(*) FROM solicitud_sangre) as requests_migrated,
        (SELECT COUNT(*) FROM donacion) as donations_migrated
    `

    console.log("📈 Migration Summary:")
    console.table(summary)
  } catch (error) {
    console.error("❌ Migration failed:", error)
    throw error
  }
}

async function validateMigration() {
  try {
    console.log("🔍 Validating migration...")

    // Check if all required tables exist
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN (
        'tipo_sangre', 'tipo_producto', 'estatus', 'usuario', 
        'donante', 'paciente', 'banco', 'unidad_sangre', 
        'solicitud_sangre', 'donacion'
      )
      ORDER BY table_name
    `

    console.log("📋 New tables created:")
    console.table(tables)

    // Check data integrity
    const integrity = await sql`
      SELECT 
        'Data Integrity Check' as check_type,
        (SELECT COUNT(*) FROM donante WHERE tipo_sangre_id IS NULL) as donors_without_blood_type,
        (SELECT COUNT(*) FROM unidad_sangre WHERE tipo_sangre_id IS NULL) as units_without_blood_type,
        (SELECT COUNT(*) FROM solicitud_sangre WHERE paciente_id IS NULL) as requests_without_patient,
        (SELECT COUNT(*) FROM usuario WHERE hash_password = 'temp_hash') as users_need_password_reset
    `

    console.log("🔒 Data Integrity:")
    console.table(integrity)

    if (integrity[0].users_need_password_reset > 0) {
      console.log("⚠️  Warning: Some users need to reset their passwords")
    }

    console.log("✅ Migration validation completed!")
  } catch (error) {
    console.error("❌ Validation failed:", error)
    throw error
  }
}

// Main execution
async function main() {
  try {
    await runMigration()
    await validateMigration()

    console.log("🎉 Database migration completed successfully!")
    console.log("📝 Next steps:")
    console.log("   1. Test the application with the new schema")
    console.log("   2. Notify users to reset their passwords")
    console.log("   3. Update any remaining hardcoded references")
    console.log("   4. Run cleanup script when ready to remove old tables")
  } catch (error) {
    console.error("💥 Migration process failed:", error)
    process.exit(1)
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
}

export { runMigration, validateMigration }
