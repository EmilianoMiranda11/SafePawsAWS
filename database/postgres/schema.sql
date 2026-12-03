-- ==========================================
-- SAFEPAWS - DATABASE SCHEMA
-- PostgreSQL
-- ==========================================

-- 1. ORGANIZACIONES
CREATE TABLE organizations (
    organization_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    address TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ROLES
CREATE TABLE roles (
    role_id SERIAL PRIMARY KEY,
    name VARCHAR(30) UNIQUE NOT NULL,
    description TEXT
);

INSERT INTO roles (name, description)
VALUES
    ('ADMIN', 'Administra la organización y sus usuarios'),
    ('CAPTURISTA', 'Registra y actualiza animales y adopciones'),
    ('LECTOR', 'Consulta la información de la organización')
ON CONFLICT (name) DO NOTHING;

-- 3. USUARIOS
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    role_id INTEGER NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_user_organization
        FOREIGN KEY (organization_id)
        REFERENCES organizations(organization_id),

    CONSTRAINT fk_user_role
        FOREIGN KEY (role_id)
        REFERENCES roles(role_id),

    CONSTRAINT unique_user_email
        UNIQUE (organization_id, email)
);

-- 4. ANIMALES
CREATE TABLE animals (
    animal_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    species VARCHAR(50) NOT NULL,
    breed VARCHAR(80),
    age INTEGER,
    gender VARCHAR(20),
    description TEXT,
    status VARCHAR(30) DEFAULT 'AVAILABLE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,

    CONSTRAINT fk_animal_organization
        FOREIGN KEY (organization_id)
        REFERENCES organizations(organization_id),

    CONSTRAINT check_animal_age
        CHECK (age IS NULL OR age >= 0),

    CONSTRAINT check_animal_status
        CHECK (status IN ('AVAILABLE', 'IN_ADOPTION', 'ADOPTED'))
);

-- 5. ADOPCIONES
CREATE TABLE adoptions (
    adoption_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    animal_id UUID NOT NULL,
    adopter_name VARCHAR(120) NOT NULL,
    adopter_email VARCHAR(150),
    adoption_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(30) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_adoption_organization
        FOREIGN KEY (organization_id)
        REFERENCES organizations(organization_id),

    CONSTRAINT fk_adoption_animal
        FOREIGN KEY (animal_id)
        REFERENCES animals(animal_id),

    CONSTRAINT check_adoption_status
        CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED'))
);

-- ==========================================
-- INDEXES
-- ==========================================

CREATE INDEX idx_users_organization
ON users(organization_id);

CREATE INDEX idx_animals_organization
ON animals(organization_id);

CREATE INDEX idx_adoptions_organization
ON adoptions(organization_id);

CREATE INDEX idx_adoptions_animal
ON adoptions(animal_id);