-- DonaBlood Database Schema
-- Complete database structure for blood donation management system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (base table for all user types)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('donor', 'patient', 'hospital_admin', 'blood_bank_admin', 'system_admin')),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(10) CHECK (gender IN ('male', 'female', 'other')),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100) DEFAULT 'España',
    is_active BOOLEAN DEFAULT true,
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood types reference table
CREATE TABLE blood_types (
    id SERIAL PRIMARY KEY,
    type VARCHAR(5) NOT NULL UNIQUE, -- A+, A-, B+, B-, AB+, AB-, O+, O-
    can_donate_to TEXT[], -- Array of compatible recipient types
    can_receive_from TEXT[] -- Array of compatible donor types
);

-- Donors table (extends users)
CREATE TABLE donors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blood_type_id INTEGER REFERENCES blood_types(id),
    weight DECIMAL(5,2), -- in kg
    height DECIMAL(5,2), -- in cm
    medical_conditions TEXT,
    medications TEXT,
    last_donation_date DATE,
    total_donations INTEGER DEFAULT 0,
    eligibility_status VARCHAR(20) DEFAULT 'pending' CHECK (eligibility_status IN ('pending', 'eligible', 'ineligible', 'temporarily_ineligible')),
    eligibility_notes TEXT,
    next_eligible_date DATE,
    emergency_contact_name VARCHAR(200),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Patients table (extends users)
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blood_type_id INTEGER REFERENCES blood_types(id),
    medical_record_number VARCHAR(50) UNIQUE,
    attending_physician VARCHAR(200),
    medical_conditions TEXT,
    allergies TEXT,
    emergency_contact_name VARCHAR(200),
    emergency_contact_phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Hospitals table
CREATE TABLE hospitals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    license_number VARCHAR(100) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) DEFAULT 'España',
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    hospital_type VARCHAR(50) CHECK (hospital_type IN ('public', 'private', 'military', 'university')),
    bed_capacity INTEGER,
    trauma_center_level VARCHAR(10),
    coordinates POINT, -- For geographic searches
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood banks table
CREATE TABLE blood_banks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    license_number VARCHAR(100) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) DEFAULT 'España',
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL,
    operating_hours TEXT,
    storage_capacity INTEGER, -- Total units capacity
    coordinates POINT, -- For geographic searches
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Hospital staff table (links users to hospitals)
CREATE TABLE hospital_staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    hospital_id UUID NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
    position VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood bank staff table (links users to blood banks)
CREATE TABLE blood_bank_staff (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    blood_bank_id UUID NOT NULL REFERENCES blood_banks(id) ON DELETE CASCADE,
    position VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood units table (individual blood units in inventory)
CREATE TABLE blood_units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    unit_number VARCHAR(50) UNIQUE NOT NULL, -- Barcode/tracking number
    blood_type_id INTEGER NOT NULL REFERENCES blood_types(id),
    donor_id UUID REFERENCES donors(id),
    blood_bank_id UUID NOT NULL REFERENCES blood_banks(id),
    collection_date DATE NOT NULL,
    expiration_date DATE NOT NULL,
    volume_ml INTEGER NOT NULL DEFAULT 450,
    status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'reserved', 'assigned', 'used', 'expired', 'discarded')),
    test_results JSONB, -- Store test results as JSON
    test_status VARCHAR(20) DEFAULT 'pending' CHECK (test_status IN ('pending', 'passed', 'failed')),
    storage_location VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood requests table
CREATE TABLE blood_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_number VARCHAR(50) UNIQUE NOT NULL,
    requester_id UUID NOT NULL REFERENCES users(id), -- Can be hospital staff or patient
    patient_id UUID REFERENCES patients(id),
    hospital_id UUID REFERENCES hospitals(id),
    blood_type_id INTEGER NOT NULL REFERENCES blood_types(id),
    units_requested INTEGER NOT NULL,
    units_fulfilled INTEGER DEFAULT 0,
    urgency_level VARCHAR(20) NOT NULL CHECK (urgency_level IN ('routine', 'urgent', 'critical', 'emergency')),
    medical_indication TEXT NOT NULL,
    required_by_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'searching', 'partially_fulfilled', 'fulfilled', 'cancelled', 'expired')),
    search_radius_km INTEGER DEFAULT 50, -- Initial search radius
    max_search_radius_km INTEGER DEFAULT 500, -- Maximum search radius
    special_requirements TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Blood assignments table (links requests to specific blood units)
CREATE TABLE blood_assignments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES blood_requests(id) ON DELETE CASCADE,
    blood_unit_id UUID NOT NULL REFERENCES blood_units(id),
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    assigned_by UUID NOT NULL REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'assigned' CHECK (status IN ('assigned', 'delivered', 'used', 'returned')),
    delivery_date TIMESTAMP WITH TIME ZONE,
    used_date TIMESTAMP WITH TIME ZONE,
    notes TEXT
);

-- Donations table (tracks donation events)
CREATE TABLE donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_id UUID NOT NULL REFERENCES donors(id),
    blood_bank_id UUID NOT NULL REFERENCES blood_banks(id),
    donation_date DATE NOT NULL,
    blood_type_id INTEGER NOT NULL REFERENCES blood_types(id),
    volume_ml INTEGER NOT NULL DEFAULT 450,
    pre_donation_vitals JSONB, -- Blood pressure, pulse, temperature, etc.
    post_donation_vitals JSONB,
    staff_notes TEXT,
    adverse_reactions TEXT,
    status VARCHAR(20) DEFAULT 'completed' CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled', 'deferred')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Medical tests table (for blood unit testing)
CREATE TABLE medical_tests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    blood_unit_id UUID NOT NULL REFERENCES blood_units(id),
    test_type VARCHAR(100) NOT NULL, -- HIV, Hepatitis B, Hepatitis C, Syphilis, etc.
    test_result VARCHAR(20) NOT NULL CHECK (test_result IN ('negative', 'positive', 'inconclusive', 'pending')),
    test_date DATE NOT NULL,
    tested_by VARCHAR(200),
    lab_reference VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Emergency alerts table
CREATE TABLE emergency_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id UUID NOT NULL REFERENCES blood_requests(id),
    alert_level VARCHAR(20) NOT NULL CHECK (alert_level IN ('yellow', 'orange', 'red')),
    message TEXT NOT NULL,
    target_audience VARCHAR(50) NOT NULL CHECK (target_audience IN ('donors', 'blood_banks', 'hospitals', 'all')),
    geographic_scope VARCHAR(50) NOT NULL CHECK (geographic_scope IN ('local', 'regional', 'national')),
    radius_km INTEGER,
    center_coordinates POINT,
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deactivated_at TIMESTAMP WITH TIME ZONE,
    deactivated_by UUID REFERENCES users(id)
);

-- Notification logs table
CREATE TABLE notification_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id),
    alert_id UUID REFERENCES emergency_alerts(id),
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('email', 'sms', 'push', 'in_app')),
    subject VARCHAR(255),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed')),
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit logs table (for tracking all system changes)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_donors_blood_type ON donors(blood_type_id);
CREATE INDEX idx_donors_eligibility ON donors(eligibility_status);
CREATE INDEX idx_blood_units_type_status ON blood_units(blood_type_id, status);
CREATE INDEX idx_blood_units_expiration ON blood_units(expiration_date);
CREATE INDEX idx_blood_requests_status ON blood_requests(status);
CREATE INDEX idx_blood_requests_urgency ON blood_requests(urgency_level);
CREATE INDEX idx_blood_requests_required_date ON blood_requests(required_by_date);
CREATE INDEX idx_donations_donor_date ON donations(donor_id, donation_date);
CREATE INDEX idx_emergency_alerts_active ON emergency_alerts(is_active);
CREATE INDEX idx_hospitals_coordinates ON hospitals USING GIST(coordinates);
CREATE INDEX idx_blood_banks_coordinates ON blood_banks USING GIST(coordinates);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_donors_updated_at BEFORE UPDATE ON donors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hospitals_updated_at BEFORE UPDATE ON hospitals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blood_banks_updated_at BEFORE UPDATE ON blood_banks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blood_units_updated_at BEFORE UPDATE ON blood_units FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blood_requests_updated_at BEFORE UPDATE ON blood_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_donations_updated_at BEFORE UPDATE ON donations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
