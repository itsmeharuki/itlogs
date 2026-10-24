import { Button } from '@/components/ui/button';
import { redirect as oauthRedirect } from '@/routes/oauth';

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42A11.97 11.97 0 0 0 12 0 11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
            />
        </svg>
    );
}

type SocialAuthButtonsProps = {
    /** Whether the page is signing the user in or up - changes the labels. */
    mode: 'signin' | 'signup';
    tabIndex?: number;
};

/**
 * Divider + Google button used on both the login and register pages.
 * The label says exactly what will happen so nobody is confused.
 */
export function SocialAuthButtons({
    mode,
    tabIndex = 0,
}: SocialAuthButtonsProps) {
    const action = mode === 'signin' ? 'Sign in' : 'Sign up';
    const dividerLabel =
        mode === 'signin' ? 'OR SIGN IN WITH' : 'OR SIGN UP WITH';

    return (
        <>
            <div className="flex items-center gap-3">
                <span className="h-px flex-1 bg-zinc-900/15 dark:bg-zinc-100/15" />
                <span className="font-pixel text-xs tracking-wider text-zinc-900/50 dark:text-zinc-100/50">
                    {dividerLabel}
                </span>
                <span className="h-px flex-1 bg-zinc-900/15 dark:bg-zinc-100/15" />
            </div>

            <div className="grid gap-3">
                <Button
                    asChild
                    variant="outline"
                    className="h-[46px] min-h-0 w-full text-base sm:h-auto sm:min-h-0 sm:text-sm"
                    tabIndex={tabIndex}
                >
                    <a
                        href={oauthRedirect('google').url}
                        data-test="google-social-button"
                    >
                        <GoogleIcon />
                        {action} with Google
                    </a>
                </Button>
            </div>
        </>
    );
}
