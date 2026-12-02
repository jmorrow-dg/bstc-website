import { NextResponse } from "next/server";

// /llms-full.txt used to 404. The citeable file is /llms.txt. This is a real
// 301 to that file, not a second document and not a soft 404.
function redirectToLlms(request: Request) {
  return NextResponse.redirect(new URL("/llms.txt", request.url), 301);
}

export function GET(request: Request) {
  return redirectToLlms(request);
}

export function HEAD(request: Request) {
  return redirectToLlms(request);
}
