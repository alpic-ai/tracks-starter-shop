<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminBasicAuth
{
    public function handle(Request $request, Closure $next): Response
    {
        $authorized = $request->getUser() === 'admin'
            && hash_equals((string) config('shop.admin_password'), (string) $request->getPassword());

        if (! $authorized) {
            return response('Unauthorized.', 401, ['WWW-Authenticate' => 'Basic realm="Bean & Leaf admin"']);
        }

        return $next($request);
    }
}
