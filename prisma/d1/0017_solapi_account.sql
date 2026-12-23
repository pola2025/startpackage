-- 네이버 SENS 종료(2027-02-10)에 맞춰 문자 발송 계정을 솔라피로 받는다. 기존 네이버클라우드 값은 그대로 둔다
ALTER TABLE "submissions" ADD COLUMN "솔라피ID" TEXT;
ALTER TABLE "submissions" ADD COLUMN "솔라피PW" TEXT;
