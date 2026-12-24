# Send worker OTP

`POST /api/v1/auth/otp`

Public. No login is required.

Starts a worker mobile OTP login. The generated ILAC app looks up the auth user whose email is `{10-digit-mobile}@worker.ilac.local`.

## Request

```json
{
  "mobile": "9848012345"
}
```

Non-digits are stripped. The mobile number must be exactly 10 digits.

## Response 200

```json
{
  "success": true,
  "message": "OTP sent",
  "data": {
    "ok": true,
    "mobile": "9848012345"
  },
  "meta": null,
  "error": null
}
```

The send success body is `{ ok, mobile }`. The OTP is omitted from the response.

Demo worker mobile: `9848012345`.

Test OTP `482916` is temporary. It is accepted only when OTP config is missing and the environment is not production. Testers use that known code. The API does not return it.

## Errors

- `400` `Enter a 10-digit mobile number.`
- `404` `This mobile number is not registered. Ask the Field Staff to register you.`
- `401` `Account is disabled`
- `503` `OTP login is not configured for this environment.`
