-- 시작 안내 영상을 끝까지 본 시각을 회원에게 남긴다 (휴대폰 강제 시청을 기기와 관계없이 한 번으로 끝낸다)
ALTER TABLE "users" ADD COLUMN "guideVideoWatchedAt" INTEGER;
