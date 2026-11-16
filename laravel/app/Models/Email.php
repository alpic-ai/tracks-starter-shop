<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $to
 * @property string $subject
 * @property string $body
 * @property Carbon $created_at
 */
#[Fillable(['to', 'subject', 'body'])]
class Email extends Model
{
    const UPDATED_AT = null;
}
