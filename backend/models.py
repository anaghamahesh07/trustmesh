from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = "sqlite:///./trustmesh.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Device(Base):
    __tablename__ = "devices"
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String, unique=True, index=True)
    name = Column(String, default="ESP32 Node")
    auth_token = Column(String)
    status = Column(String, default="ACTIVE")
    current_trust = Column(Float, default=100.0)
    last_seen = Column(DateTime, default=datetime.utcnow)

class TelemetryLog(Base):
    __tablename__ = "telemetry_logs"
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String, index=True)
    temperature = Column(Float)
    humidity = Column(Float)
    motion = Column(Integer)
    trust_score = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)

class SecurityAlert(Base):
    __tablename__ = "security_alerts"
    id = Column(Integer, primary_key=True, index=True)
    device_id = Column(String, index=True)
    alert_type = Column(String)
    severity = Column(String)
    description = Column(String)
    resolved = Column(Boolean, default=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    if not db.query(Device).filter(Device.device_id == "ESP32_NODE_01").first():
        node = Device(
            device_id="ESP32_NODE_01",
            name="Lab ESP32 Environment Monitor",
            auth_token="TRUSTMESH_SECURE_TOKEN_01",
            status="ACTIVE",
            current_trust=100.0,
        )
        db.add(node)
        db.commit()
    db.close()
