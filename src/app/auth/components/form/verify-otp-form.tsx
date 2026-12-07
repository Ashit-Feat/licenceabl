import { cn } from "cn"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { AUTH_ROUTE } from "../../const/route"
import { Link } from "react-router-dom"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { REGEXP_ONLY_DIGITS } from "input-otp"

export function VerifyOtpForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  return (
    <form className={cn("flex flex-col gap-6", className)} {...props}>
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Verify OTP</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your otp below to verify email
          </p>
        </div>
        <Field>
          <FieldLabel htmlFor="otp">OTP</FieldLabel>
          <InputOTP id="digits-only" maxLength={6} pattern={REGEXP_ONLY_DIGITS}>
            <InputOTPGroup className="w-full justify-between">
              <InputOTPSlot className="size-10 rounded-lg border" index={0} />
              <InputOTPSlot className="size-10 rounded-lg border" index={1} />
              <InputOTPSlot className="size-10 rounded-lg border" index={2} />
              <InputOTPSlot className="size-10 rounded-lg border" index={3} />
              <InputOTPSlot className="size-10 rounded-lg border" index={4} />
              <InputOTPSlot className="size-10 rounded-lg border" index={5} />
            </InputOTPGroup>
          </InputOTP>
        </Field>
        <Field>
          <Button type="submit">Send OTP</Button>
        </Field>
        <Field>
          <FieldDescription className="text-center">
            Don&apos;t receive otp?{" "}
            <Link
              to={AUTH_ROUTE.signUp}
              className="underline underline-offset-4"
            >
              Resend
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  )
}
