"""
테스트 계정 생성 스크립트
"""
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models.user import User

# 비밀번호 해싱 설정
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def create_test_user():
    """테스트 사용자 계정 생성"""
    # 테이블 생성 (없는 경우)
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        # 기존 테스트 사용자 확인
        existing_user = db.query(User).filter(User.username == "testuser").first()
        if existing_user:
            print("[WARNING] 테스트 계정이 이미 존재합니다.")
            print(f"   Username: {existing_user.username}")
            print(f"   Email: {existing_user.email}")
            return

        # 비밀번호 해싱
        password = "test1234"
        hashed_password = pwd_context.hash(password)

        # 새 테스트 사용자 생성
        test_user = User(
            username="testuser",
            email="test@example.com",
            password_hash=hashed_password
        )

        db.add(test_user)
        db.commit()
        db.refresh(test_user)

        print("[SUCCESS] 테스트 계정이 성공적으로 생성되었습니다!")
        print(f"   ID: {test_user.id}")
        print(f"   Username: {test_user.username}")
        print(f"   Email: {test_user.email}")
        print(f"   Password: {password}")
        print(f"   Created at: {test_user.created_at}")

    except Exception as e:
        print(f"[ERROR] 오류 발생: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    create_test_user()
