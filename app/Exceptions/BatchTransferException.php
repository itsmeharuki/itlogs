<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Thrown when a custody transfer cannot be completed: no stock available,
 * ambiguous source, insufficient quantity, or the lot is not transferable.
 *
 * Controllers catch this and turn the message into a friendly toast while
 * leaving inventory and ownership untouched (the transfer is atomic).
 */
class BatchTransferException extends RuntimeException
{
    public function __construct(string $message, int $status = 422)
    {
        parent::__construct($message, $status);
    }
}
