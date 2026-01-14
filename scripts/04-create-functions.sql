-- Utility functions for the blood donation system

-- Function to check blood type compatibility
CREATE OR REPLACE FUNCTION check_blood_compatibility(donor_type VARCHAR(5), recipient_type VARCHAR(5))
RETURNS BOOLEAN AS $$
DECLARE
    compatible BOOLEAN := FALSE;
BEGIN
    SELECT recipient_type = ANY(bt.can_donate_to)
    INTO compatible
    FROM blood_types bt
    WHERE bt.type = donor_type;
    
    RETURN COALESCE(compatible, FALSE);
END;
$$ LANGUAGE plpgsql;

-- Function to calculate distance between two points (Haversine formula)
CREATE OR REPLACE FUNCTION calculate_distance_km(lat1 FLOAT, lon1 FLOAT, lat2 FLOAT, lon2 FLOAT)
RETURNS FLOAT AS $$
DECLARE
    R FLOAT := 6371; -- Earth's radius in kilometers
    dLat FLOAT;
    dLon FLOAT;
    a FLOAT;
    c FLOAT;
BEGIN
    dLat := radians(lat2 - lat1);
    dLon := radians(lon2 - lon1);
    
    a := sin(dLat/2) * sin(dLat/2) + cos(radians(lat1)) * cos(radians(lat2)) * sin(dLon/2) * sin(dLon/2);
    c := 2 * atan2(sqrt(a), sqrt(1-a));
    
    RETURN R * c;
END;
$$ LANGUAGE plpgsql;

-- Function to find available blood units by type and location
CREATE OR REPLACE FUNCTION find_available_blood_units(
    p_blood_type_id INTEGER,
    p_units_needed INTEGER,
    p_center_lat FLOAT,
    p_center_lon FLOAT,
    p_max_distance_km INTEGER DEFAULT 100
)
RETURNS TABLE(
    unit_id UUID,
    blood_bank_name VARCHAR(200),
    distance_km FLOAT,
    expiration_date DATE
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        bu.id,
        bb.name,
        calculate_distance_km(p_center_lat, p_center_lon, ST_Y(bb.coordinates), ST_X(bb.coordinates)) as distance,
        bu.expiration_date
    FROM blood_units bu
    JOIN blood_banks bb ON bu.blood_bank_id = bb.id
    WHERE bu.blood_type_id = p_blood_type_id
        AND bu.status = 'available'
        AND bu.test_status = 'passed'
        AND bu.expiration_date > CURRENT_DATE
        AND bb.is_active = true
        AND calculate_distance_km(p_center_lat, p_center_lon, ST_Y(bb.coordinates), ST_X(bb.coordinates)) <= p_max_distance_km
    ORDER BY distance, bu.expiration_date
    LIMIT p_units_needed;
END;
$$ LANGUAGE plpgsql;

-- Function to check donor eligibility
CREATE OR REPLACE FUNCTION check_donor_eligibility(p_donor_id UUID)
RETURNS TABLE(
    is_eligible BOOLEAN,
    reason TEXT,
    next_eligible_date DATE
) AS $$
DECLARE
    donor_record RECORD;
    days_since_last_donation INTEGER;
    min_interval_days INTEGER := 56; -- 8 weeks between donations
BEGIN
    SELECT d.*, u.gender, u.date_of_birth
    INTO donor_record
    FROM donors d
    JOIN users u ON d.user_id = u.id
    WHERE d.id = p_donor_id;
    
    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, 'Donor not found', NULL::DATE;
        RETURN;
    END IF;
    
    -- Check if donor is marked as ineligible
    IF donor_record.eligibility_status = 'ineligible' THEN
        RETURN QUERY SELECT FALSE, 'Donor marked as permanently ineligible', NULL::DATE;
        RETURN;
    END IF;
    
    -- Check if donor is temporarily ineligible
    IF donor_record.eligibility_status = 'temporarily_ineligible' AND donor_record.next_eligible_date > CURRENT_DATE THEN
        RETURN QUERY SELECT FALSE, 'Donor temporarily ineligible', donor_record.next_eligible_date;
        RETURN;
    END IF;
    
    -- Check minimum interval since last donation
    IF donor_record.last_donation_date IS NOT NULL THEN
        days_since_last_donation := CURRENT_DATE - donor_record.last_donation_date;
        IF days_since_last_donation < min_interval_days THEN
            RETURN QUERY SELECT FALSE, 
                'Minimum interval not met since last donation', 
                (donor_record.last_donation_date + INTERVAL '56 days')::DATE;
            RETURN;
        END IF;
    END IF;
    
    -- Check minimum weight (50kg)
    IF donor_record.weight < 50 THEN
        RETURN QUERY SELECT FALSE, 'Weight below minimum requirement (50kg)', NULL::DATE;
        RETURN;
    END IF;
    
    -- If all checks pass
    RETURN QUERY SELECT TRUE, 'Eligible for donation', CURRENT_DATE;
END;
$$ LANGUAGE plpgsql;

-- Function to update blood request status based on fulfillment
CREATE OR REPLACE FUNCTION update_request_status()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE blood_requests 
    SET status = CASE 
        WHEN units_fulfilled >= units_requested THEN 'fulfilled'
        WHEN units_fulfilled > 0 THEN 'partially_fulfilled'
        ELSE status
    END,
    updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.request_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update request status when assignments are made
CREATE TRIGGER update_request_status_trigger
    AFTER INSERT OR UPDATE ON blood_assignments
    FOR EACH ROW
    EXECUTE FUNCTION update_request_status();

-- Function to create audit log entries
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (user_id, action, table_name, record_id, old_values, new_values)
    VALUES (
        COALESCE(current_setting('app.current_user_id', true)::UUID, NULL),
        TG_OP,
        TG_TABLE_NAME,
        COALESCE(NEW.id, OLD.id),
        CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
    );
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Apply audit triggers to critical tables
CREATE TRIGGER audit_blood_units AFTER INSERT OR UPDATE OR DELETE ON blood_units FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_blood_requests AFTER INSERT OR UPDATE OR DELETE ON blood_requests FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_blood_assignments AFTER INSERT OR UPDATE OR DELETE ON blood_assignments FOR EACH ROW EXECUTE FUNCTION create_audit_log();
CREATE TRIGGER audit_donations AFTER INSERT OR UPDATE OR DELETE ON donations FOR EACH ROW EXECUTE FUNCTION create_audit_log();
