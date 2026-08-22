export default function Heading({
    title,
    description,
    variant = 'default',
}: {
    title: string;
    description?: string;
    variant?: 'default' | 'small';
}) {
    return (
        <header className={variant === 'small' ? '' : 'mb-8 space-y-0.5'}>
            <h2
                className={
                    variant === 'small'
                        ? 'mb-0.5 font-cartoon text-base font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100'
                        : 'font-cartoon text-xl font-bold tracking-wide text-zinc-900 uppercase dark:text-zinc-100'
                }
            >
                {title}
            </h2>
            {description && (
                <p className="font-sans text-sm font-medium text-zinc-900/60 dark:text-zinc-100/60">
                    {description}
                </p>
            )}
        </header>
    );
}
