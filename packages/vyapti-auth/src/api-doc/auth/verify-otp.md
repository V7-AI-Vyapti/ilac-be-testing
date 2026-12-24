# Verify worker OTP

`POST /api/v1/auth/otp/verify`

Public. No login is required.

Completes worker mobile OTP login and issues the same JWT session as email login. The refresh cookie is set on success.

## Request

```json
{
  "mobile": "9848012345",
  "otp": "482916"
}
```

Non-digits are stripped from `mobile`. The mobile number must be exactly 10 digits.

## Response 200

```json
{
  "success": true,
  "message": "Logged in",
  "data": {
    "ok": true,
    "mobile": "9848012345",
    "access_token": "<jwt>",
    "token_type": "Bearer",
    "expires_in": 86400,
    "user": {
      "id": "12",
      "email": "9848012345@worker.ilac.local",
      "display_name": "Sunil Waghmore"
    }
  },
  "meta": null,
  "error": null
}
```

The verify response does not echo the OTP.

Demo worker mobile: `9848012345`.

Test OTP `482916` is temporary. It is accepted only when OTP config is missing and the environment is not production. In that mode, verify also accepts the hardcoded OTP when send was skipped. Testers use that known code. The API does not return it.

When OTP is configured, the hardcoded OTP is rejected.

## Errors

- `400` `Enter a 10-digit mobile number.`
- `400` `Invalid OTP.`
- `400` `Request an OTP for your mobile number before verifying.`
- `400` `The OTP does not match the mobile number that requested it.`
- `404` `This mobile number is not registered. Ask the Field Staff to register you.`
- `401` `Account is disabled`
- `503` `OTP login is not configured for this environment.`
