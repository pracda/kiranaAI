from dataclasses import dataclass

from fastapi import Header, HTTPException


@dataclass(frozen=True)
class RequestContext:
    """
    Trusted, server-side tenant context for a request. Built only from the
    caller's headers and forwarded verbatim to the backend, which re-validates
    membership. The LLM never sees or supplies these values, so it cannot direct
    a tool at another business.
    """

    access_token: str
    business_id: str

    def auth_headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.access_token}",
            "X-Business-Id": self.business_id,
        }


def request_context(
    authorization: str | None = Header(default=None),
    x_business_id: str | None = Header(default=None, alias="X-Business-Id"),
) -> RequestContext:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token.")
    if not x_business_id:
        raise HTTPException(status_code=400, detail="Missing X-Business-Id header.")
    token = authorization.split(" ", 1)[1].strip()
    return RequestContext(access_token=token, business_id=x_business_id.strip())
