/**
 * 문자·알림톡을 보낼 곳. SENS 는 2027-02-10 에 종료된다.
 * 발송 서버(sms.polarad.co.kr)는 SENS 와 같은 요청·서명을 받아 솔라피로 보내므로 주소와 키만 다르다.
 * RELAY_* 환경변수를 지우고 재배포하면 모두 SENS 로 돌아간다.
 */
export interface SendRoute {
  baseUrl: string;
  accessKey: string;
  secretKey: string;
}

export function sensRoute(): SendRoute {
  return {
    baseUrl: "https://sens.apigw.ntruss.com",
    accessKey: process.env.NCP_ACCESS_KEY || "",
    secretKey: process.env.NCP_SECRET_KEY || "",
  };
}

export function relayRoute(): SendRoute | null {
  const accessKey = process.env.RELAY_ACCESS_KEY?.trim();
  const secretKey = process.env.RELAY_SECRET_KEY?.trim();
  return accessKey && secretKey
    ? { baseUrl: "https://sms.polarad.co.kr", accessKey, secretKey }
    : null;
}
