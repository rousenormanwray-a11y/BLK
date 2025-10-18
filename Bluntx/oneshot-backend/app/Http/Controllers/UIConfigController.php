<?php

namespace App\Http\Controllers;

use App\Models\UIConfig;
use Illuminate\Http\Request;

class UIConfigController extends Controller
{
    public function getUIConfig(Request $request)
    {
        $configs = UIConfig::where('user_id', auth()->id())
            ->where('is_active', true)
            ->get()
            ->keyBy('config_key');

        return response()->json($configs);
    }

    public function getConfig(Request $request)
    {
        $configs = UIConfig::where('user_id', auth()->id())
            ->where('is_active', true)
            ->get()
            ->keyBy('config_key');

        return response()->json([
            'success' => true,
            'data' => $configs
        ]);
    }

    public function updateConfig(Request $request)
    {
        $validated = $request->validate([
            'config_type' => 'required|string|in:theme,layout,preferences,notifications',
            'config_key' => 'required|string',
            'config_value' => 'required|array',
            'is_active' => 'boolean'
        ]);

        $config = UIConfig::updateOrCreate(
            [
                'user_id' => auth()->id(),
                'config_key' => $validated['config_key']
            ],
            [
                'config_type' => $validated['config_type'],
                'config_value' => $validated['config_value'],
                'is_active' => $validated['is_active'] ?? true
            ]
        );

        return response()->json([
            'success' => true,
            'config' => $config
        ]);
    }

    public function setConfig(Request $request)
    {
        $validated = $request->validate([
            'config_type' => 'required|string|in:theme,layout,preferences,notifications',
            'config_key' => 'required|string',
            'config_value' => 'required|array',
            'is_active' => 'boolean'
        ]);

        $config = UIConfig::updateOrCreate(
            [
                'user_id' => auth()->id(),
                'config_key' => $validated['config_key']
            ],
            [
                'config_type' => $validated['config_type'],
                'config_value' => $validated['config_value'],
                'is_active' => $validated['is_active'] ?? true
            ]
        );

        return response()->json([
            'success' => true,
            'config' => $config
        ]);
    }

    public function getConfigByType(Request $request, $type)
    {
        $configs = UIConfig::where('user_id', auth()->id())
            ->where('config_type', $type)
            ->where('is_active', true)
            ->get()
            ->keyBy('config_key');

        return response()->json([
            'success' => true,
            'data' => $configs
        ]);
    }

    public function deleteConfig(Request $request, $key)
    {
        $config = UIConfig::where('user_id', auth()->id())
            ->where('config_key', $key)
            ->firstOrFail();

        $config->delete();

        return response()->json(['success' => true]);
    }

    public function resetConfig(Request $request)
    {
        UIConfig::where('user_id', auth()->id())->delete();

        return response()->json(['success' => true]);
    }

    public function setUIConfig(Request $request)
    {
        $validated = $request->validate([
            'config_type' => 'required|string|in:theme,layout,preferences,notifications',
            'config_key' => 'required|string',
            'config_value' => 'required|array',
            'is_active' => 'boolean'
        ]);

        $config = UIConfig::updateOrCreate(
            [
                'user_id' => auth()->id(),
                'config_key' => $validated['config_key']
            ],
            [
                'config_type' => $validated['config_type'],
                'config_value' => $validated['config_value'],
                'is_active' => $validated['is_active'] ?? true
            ]
        );

        return response()->json([
            'success' => true,
            'config' => $config
        ]);
    }

    public function getUIConfigByType(Request $request, $type)
    {
        $configs = UIConfig::where('user_id', auth()->id())
            ->where('config_type', $type)
            ->where('is_active', true)
            ->get()
            ->keyBy('config_key');

        return response()->json($configs);
    }

    public function deleteUIConfig(Request $request, $key)
    {
        $config = UIConfig::where('user_id', auth()->id())
            ->where('config_key', $key)
            ->firstOrFail();

        $config->delete();

        return response()->json(['success' => true]);
    }

    public function resetUIConfig(Request $request)
    {
        UIConfig::where('user_id', auth()->id())->delete();

        return response()->json(['success' => true]);
    }
}
