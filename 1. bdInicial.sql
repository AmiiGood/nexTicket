-- Departamentos/Áreas
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Categorías por departamento
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID REFERENCES departments(id),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  active BOOLEAN DEFAULT TRUE
);

-- Sub-categorías
CREATE TABLE subcategories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES categories(id),
  name VARCHAR(100) NOT NULL,
  active BOOLEAN DEFAULT TRUE
);

-- SLA por departamento + prioridad
CREATE TABLE sla_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID REFERENCES departments(id),
  priority VARCHAR(20) NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  response_time_hours INT NOT NULL,   -- tiempo para primera respuesta
  resolution_time_hours INT NOT NULL, -- tiempo para resolver
  UNIQUE(department_id, priority)
);

-- Usuarios con roles
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'agent', 'client')),
  department_id UUID REFERENCES departments(id), -- agentes pertenecen a un área
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Equipos dentro de un departamento
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  department_id UUID REFERENCES departments(id)
);

CREATE TABLE team_members (
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (team_id, user_id)
);

-- Tickets
CREATE TABLE tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'waiting', 'resolved', 'closed')),
  priority VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  department_id UUID REFERENCES departments(id),
  category_id UUID REFERENCES categories(id),
  subcategory_id UUID REFERENCES subcategories(id),
  created_by UUID REFERENCES users(id),
  assigned_to UUID REFERENCES users(id),
  team_id UUID REFERENCES teams(id),
  sla_response_due_at TIMESTAMP,    -- se calcula al crear con sla_policies
  sla_resolution_due_at TIMESTAMP,
  sla_breached BOOLEAN DEFAULT FALSE,
  closed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Comentarios
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  is_internal BOOLEAN DEFAULT FALSE, -- notas internas solo visibles para agentes/admin
  created_at TIMESTAMP DEFAULT NOW()
);

-- Adjuntos
CREATE TABLE attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  uploaded_by UUID REFERENCES users(id),
  filename VARCHAR(255) NOT NULL,
  storage_path TEXT NOT NULL,  -- ruta en S3/local
  mime_type VARCHAR(100),
  size_bytes INT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Audit log / historial de cambios
CREATE TABLE ticket_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID REFERENCES tickets(id) ON DELETE CASCADE,
  changed_by UUID REFERENCES users(id),
  field VARCHAR(50) NOT NULL,       -- 'status', 'priority', 'assigned_to', etc.
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Notificaciones
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  ticket_id UUID REFERENCES tickets(id),
  type VARCHAR(50) NOT NULL, -- 'ticket_assigned', 'comment_added', 'status_changed', 'sla_warning'
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_department ON tickets(department_id);
CREATE INDEX idx_tickets_assigned ON tickets(assigned_to);
CREATE INDEX idx_tickets_created_by ON tickets(created_by);
CREATE INDEX idx_tickets_sla_breach ON tickets(sla_resolution_due_at) WHERE sla_breached = FALSE;
CREATE INDEX idx_ticket_history_ticket ON ticket_history(ticket_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, read);

ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

DO $$
DECLARE
  dept_it UUID; dept_rrhh UUID; dept_fin UUID; dept_ops UUID;
  cat_hw UUID; cat_sw UUID; cat_net UUID; cat_nom UUID; cat_vac UUID; cat_fac UUID;
  u_agent1 UUID; u_agent2 UUID; u_agent3 UUID; u_agent4 UUID;
  u_client1 UUID; u_client2 UUID; u_client3 UUID;
BEGIN

-- Departamentos
INSERT INTO departments (name, description) VALUES ('IT', 'Soporte tecnológico') RETURNING id INTO dept_it;
INSERT INTO departments (name, description) VALUES ('RRHH', 'Recursos Humanos') RETURNING id INTO dept_rrhh;
INSERT INTO departments (name, description) VALUES ('Finanzas', 'Contabilidad y finanzas') RETURNING id INTO dept_fin;
INSERT INTO departments (name, description) VALUES ('Operaciones', 'Logística y operaciones') RETURNING id INTO dept_ops;

-- Categorías
INSERT INTO categories (name, department_id) VALUES ('Hardware', dept_it) RETURNING id INTO cat_hw;
INSERT INTO categories (name, department_id) VALUES ('Software', dept_it) RETURNING id INTO cat_sw;
INSERT INTO categories (name, department_id) VALUES ('Redes', dept_it) RETURNING id INTO cat_net;
INSERT INTO categories (name, department_id) VALUES ('Nómina', dept_rrhh) RETURNING id INTO cat_nom;
INSERT INTO categories (name, department_id) VALUES ('Vacaciones', dept_rrhh) RETURNING id INTO cat_vac;
INSERT INTO categories (name, department_id) VALUES ('Facturación', dept_fin) RETURNING id INTO cat_fac;

-- SLA policies
INSERT INTO sla_policies (department_id, priority, response_time_hours, resolution_time_hours) VALUES
  (dept_it,   'low',      24, 72), (dept_it,   'medium',  8, 24), (dept_it,   'high',    2,  8), (dept_it,   'critical', 1,  4),
  (dept_rrhh, 'low',      48, 96), (dept_rrhh, 'medium', 24, 48), (dept_rrhh, 'high',    4, 12), (dept_rrhh, 'critical', 2,  6),
  (dept_fin,  'low',      48, 96), (dept_fin,  'medium', 24, 48), (dept_fin,  'high',    4, 12), (dept_fin,  'critical', 1,  4),
  (dept_ops,  'low',      48, 96), (dept_ops,  'medium', 24, 48), (dept_ops,  'high',    4, 12), (dept_ops,  'critical', 2,  6)
ON CONFLICT (department_id, priority) DO NOTHING;

-- Usuarios (password = "password123")
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Carlos Mendoza', 'carlos@empresa.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'agent', dept_it)
  RETURNING id INTO u_agent1;
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Laura Gómez', 'laura@empresa.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'agent', dept_rrhh)
  RETURNING id INTO u_agent2;
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Roberto Silva', 'roberto@empresa.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'agent', dept_fin)
  RETURNING id INTO u_agent3;
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Diego Castillo', 'diego@empresa.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'agent', dept_ops)
  RETURNING id INTO u_agent4;
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Ana Torres', 'ana@empresa.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', NULL)
  RETURNING id INTO u_client1;
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Miguel Herrera', 'miguel@empresa.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', NULL)
  RETURNING id INTO u_client2;
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Sofia Ramírez', 'sofia@empresa.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'client', NULL)
  RETURNING id INTO u_client3;

-- Tickets
INSERT INTO tickets (title, description, status, priority, department_id, category_id, created_by, assigned_to, created_at, updated_at, sla_response_due_at, sla_resolution_due_at) VALUES
  ('Laptop no enciende', 'La laptop dell del área de ventas no enciende desde esta mañana.', 'open', 'high', dept_it, cat_hw, u_client1, u_agent1, NOW()-INTERVAL '2 days', NOW()-INTERVAL '2 days', NOW()+INTERVAL '1 hour', NOW()+INTERVAL '3 hours'),
  ('Error en sistema de nómina', 'Al generar el recibo de sueldo aparece un error de cálculo en deducciones.', 'in_progress', 'critical', dept_rrhh, cat_nom, u_client2, u_agent2, NOW()-INTERVAL '1 day', NOW()-INTERVAL '5 hours', NOW()-INTERVAL '2 hours', NOW()+INTERVAL '2 hours'),
  ('Sin acceso a internet en piso 3', 'Todos los equipos del piso 3 perdieron conectividad desde las 9am.', 'open', 'critical', dept_it, cat_net, u_client3, u_agent1, NOW()-INTERVAL '6 hours', NOW()-INTERVAL '6 hours', NOW()-INTERVAL '5 hours', NOW()+INTERVAL '30 minutes'),
  ('Solicitud de vacaciones julio', 'Necesito tramitar mis vacaciones del 14 al 25 de julio.', 'waiting', 'low', dept_rrhh, cat_vac, u_client1, u_agent2, NOW()-INTERVAL '5 days', NOW()-INTERVAL '3 days', NOW()+INTERVAL '48 hours', NOW()+INTERVAL '96 hours'),
  ('Factura duplicada en sistema', 'Se generó una factura duplicada para el cliente XYZ Corp en marzo.', 'open', 'medium', dept_fin, cat_fac, u_client2, u_agent3, NOW()-INTERVAL '3 days', NOW()-INTERVAL '3 days', NOW()+INTERVAL '6 hours', NOW()+INTERVAL '24 hours'),
  ('Actualización de software contable', 'Se requiere actualizar el sistema SAP a la versión más reciente.', 'in_progress', 'medium', dept_it, cat_sw, u_client3, u_agent1, NOW()-INTERVAL '7 days', NOW()-INTERVAL '1 day', NOW()+INTERVAL '12 hours', NOW()+INTERVAL '48 hours'),
  ('Impresora de recepción sin tóner', 'La impresora HP de recepción muestra nivel de tóner crítico.', 'resolved', 'low', dept_it, cat_hw, u_client1, u_agent1, NOW()-INTERVAL '10 days', NOW()-INTERVAL '8 days', NOW()-INTERVAL '9 days', NOW()-INTERVAL '7 days'),
  ('Correo corporativo no sincroniza', 'Outlook no sincroniza desde el viernes, los correos llegan con retraso.', 'open', 'high', dept_it, cat_sw, u_client2, NULL, NOW()-INTERVAL '1 day', NOW()-INTERVAL '1 day', NOW()+INTERVAL '1 hour', NOW()+INTERVAL '7 hours'),
  ('Ajuste de sueldo no reflejado', 'El incremento salarial aprobado en marzo no aparece en el recibo de abril.', 'in_progress', 'high', dept_rrhh, cat_nom, u_client3, u_agent2, NOW()-INTERVAL '4 days', NOW()-INTERVAL '2 days', NOW()+INTERVAL '3 hours', NOW()+INTERVAL '10 hours'),
  ('Servidor de archivos lento', 'El servidor NAS del departamento de diseño responde muy lento desde el lunes.', 'open', 'medium', dept_it, cat_net, u_client1, u_agent1, NOW()-INTERVAL '2 days', NOW()-INTERVAL '2 days', NOW()+INTERVAL '4 hours', NOW()+INTERVAL '20 hours'),
  ('Reembolso de gastos pendiente', 'Tengo gastos de viaje de febrero que aún no han sido reembolsados.', 'waiting', 'medium', dept_fin, cat_fac, u_client2, u_agent3, NOW()-INTERVAL '15 days', NOW()-INTERVAL '10 days', NOW()+INTERVAL '24 hours', NOW()+INTERVAL '48 hours'),
  ('VPN no conecta desde casa', 'Desde la actualización de Windows el cliente VPN no conecta.', 'resolved', 'medium', dept_it, cat_sw, u_client3, u_agent1, NOW()-INTERVAL '8 days', NOW()-INTERVAL '6 days', NOW()-INTERVAL '7 days', NOW()-INTERVAL '5 days'),
  ('Alta de usuario nuevo en sistema', 'Ingresa nueva colaboradora el lunes, necesita accesos a ERP y correo.', 'open', 'medium', dept_it, cat_sw, u_client1, NULL, NOW()-INTERVAL '1 day', NOW()-INTERVAL '1 day', NOW()+INTERVAL '6 hours', NOW()+INTERVAL '22 hours'),
  ('Constancia de empleo urgente', 'Requiero constancia de empleo para trámite de visa, es urgente.', 'in_progress', 'high', dept_rrhh, cat_nom, u_client2, u_agent2, NOW()-INTERVAL '12 hours', NOW()-INTERVAL '10 hours', NOW()+INTERVAL '1 hour', NOW()+INTERVAL '5 hours'),
  ('Mouse y teclado dañados', 'El mouse y teclado de mi estación de trabajo dejaron de funcionar.', 'closed', 'low', dept_it, cat_hw, u_client3, u_agent1, NOW()-INTERVAL '20 days', NOW()-INTERVAL '18 days', NOW()-INTERVAL '19 days', NOW()-INTERVAL '17 days'),
  ('Error al exportar reportes a Excel', 'El módulo de reportes falla al intentar exportar archivos .xlsx.', 'open', 'medium', dept_it, cat_sw, u_client1, NULL, NOW()-INTERVAL '3 days', NOW()-INTERVAL '3 days', NOW()+INTERVAL '6 hours', NOW()+INTERVAL '20 hours'),
  ('Capacitación en nueva herramienta', 'Se solicita capacitación para el equipo en el uso de Jira.', 'waiting', 'low', dept_ops, NULL, u_client2, u_agent4, NOW()-INTERVAL '6 days', NOW()-INTERVAL '4 days', NOW()+INTERVAL '48 hours', NOW()+INTERVAL '96 hours'),
  ('Falla en sistema de control de acceso', 'Las tarjetas de acceso del edificio B no funcionan desde las 7am.', 'in_progress', 'critical', dept_ops, NULL, u_client3, u_agent4, NOW()-INTERVAL '3 hours', NOW()-INTERVAL '2 hours', NOW()-INTERVAL '1 hour', NOW()+INTERVAL '1 hour'),
  ('Solicitud de segundo monitor', 'Para mejorar productividad solicito un segundo monitor para mi estación.', 'open', 'low', dept_it, cat_hw, u_client1, NULL, NOW()-INTERVAL '4 days', NOW()-INTERVAL '4 days', NOW()+INTERVAL '24 hours', NOW()+INTERVAL '72 hours'),
  ('Base de datos no responde', 'El servidor de base de datos de producción no responde desde las 6pm.', 'in_progress', 'critical', dept_it, cat_net, u_client2, u_agent1, NOW()-INTERVAL '5 hours', NOW()-INTERVAL '4 hours', NOW()-INTERVAL '4 hours', NOW()+INTERVAL '45 minutes');

END $$;

CREATE TABLE business_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=domingo, 6=sábado
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

-- Horario por defecto: lunes a viernes 9am-6pm
INSERT INTO business_hours (day_of_week, start_time, end_time) VALUES
  (1, '09:00', '18:00'),
  (2, '09:00', '18:00'),
  (3, '09:00', '18:00'),
  (4, '09:00', '18:00'),
  (5, '09:00', '18:00');

ALTER TABLE attachments ADD COLUMN IF NOT EXISTS original_name VARCHAR(255);
ALTER TABLE attachments ADD COLUMN IF NOT EXISTS file_size INTEGER;
UPDATE attachments SET original_name = filename WHERE original_name IS NULL;