<?php
declare(strict_types=1);

/*
|--------------------------------------------------------------------------
| Bootstrap File
|--------------------------------------------------------------------------
|
| The bootstrap file for the application. It creates the application instance
| and handles the incoming request.
|
*/

use App\Kernel;
use Illuminate\Contracts\Http\Kernel as HttpKernelContract;
use Illuminate\Http\Request;
use Symfony\Component\Debug\ExceptionHandler as SymfonyExceptionHandler;
use Illuminate\Foundation\Exceptions\Handler as LaravelExceptionHandler;

require __DIR__.'/../vendor/autoload.php';

$app = require_once __DIR__.'/../bootstrap/app.php';

/*
|--------------------------------------------------------------------------
| Register The Exception Handling
|--------------------------------------------------------------------------
|
| Here we will register the exception handling for the application. We will
| set up the handler to catch Redis exceptions and log them accordingly.
|
*/

set_exception_handler(function ($e) {
    if ($e instanceof RedisException) {
        error_log("Redis Exception Caught: " . $e->getMessage());
        // Optionally, implement fallback logic or continue gracefully
    } else {
        throw $e;
    }
});

/*
|--------------------------------------------------------------------------
| Run The Application
|--------------------------------------------------------------------------
|
| Once we have the application instance, we can handle the incoming request
| through the kernel, and send the associated response back to the client's
| browser allowing them to enjoy your fantastic application.
|
*/

$request = Request::capture();
$response = $app->make(HttpKernelContract::class)->handle($request);
$response->send();

$app->terminate($request, $response);