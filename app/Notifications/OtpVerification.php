<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Sent synchronously so the code is delivered immediately without a queue
 * worker running (OTP emails must not be silently delayed).
 */
class OtpVerification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $code,
        public int $expiresInMinutes,
    ) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Verify your itLogs account')
            ->greeting('Welcome to itLogs')
            ->line('Use the verification code below to confirm your email address.')
            ->line("**{$this->code}**")
            ->line("This code expires in {$this->expiresInMinutes} minutes.")
            ->line('If you did not create this account, you can safely ignore this email.')
            ->salutation('— The itLogs Team');
    }
}
