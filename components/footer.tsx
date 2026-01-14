import { Heart, Mail, Phone, MapPin } from "lucide-react"
import Link from "next/link"

export function Footer() {
  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Heart className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">DonaBlood</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Conectando vidas a través de la donación de sangre. Una plataforma segura y eficiente para salvar vidas.
            </p>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Para Donantes</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/register-donor" className="text-muted-foreground hover:text-primary">
                  Registrarse como Donante
                </Link>
              </li>
              <li>
                <Link href="/eligibility" className="text-muted-foreground hover:text-primary">
                  Requisitos de Elegibilidad
                </Link>
              </li>
              <li>
                <Link href="/donation-centers" className="text-muted-foreground hover:text-primary">
                  Centros de Donación
                </Link>
              </li>
              <li>
                <Link href="/my-donations" className="text-muted-foreground hover:text-primary">
                  Mi Historial
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Para Hospitales</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/hospital-register" className="text-muted-foreground hover:text-primary">
                  Registro de Hospital
                </Link>
              </li>
              <li>
                <Link href="/request-blood" className="text-muted-foreground hover:text-primary">
                  Solicitar Sangre
                </Link>
              </li>
              <li>
                <Link href="/inventory-management" className="text-muted-foreground hover:text-primary">
                  Gestión de Inventario
                </Link>
              </li>
              <li>
                <Link href="/emergency-protocol" className="text-muted-foreground hover:text-primary">
                  Protocolo de Emergencia
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Contacto</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                +34 900 123 456
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                info@donablood.es
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                Madrid, España
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 DonaBlood. Todos los derechos reservados. Salvando vidas juntos.</p>
        </div>
      </div>
    </footer>
  )
}
