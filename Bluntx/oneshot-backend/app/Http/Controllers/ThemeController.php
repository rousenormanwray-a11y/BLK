<?php

namespace App\Http\Controllers;

use App\Models\Theme;
use App\Models\UserTheme;
use Illuminate\Http\Request;

class ThemeController extends Controller
{
    public function getThemes()
    {
        $themes = Theme::where('is_active', true)->get();
        return response()->json($themes);
    }

    public function getAvailableThemes()
    {
        $themes = Theme::where('is_active', true)->get();
        return response()->json([
            'success' => true,
            'data' => $themes
        ]);
    }

    public function setUserTheme(Request $request)
    {
        $validated = $request->validate([
            'theme_name' => 'required|string',
            'custom_colors' => 'nullable|array',
            'preferences' => 'nullable|array'
        ]);

        UserTheme::updateOrCreate(
            ['user_id' => auth()->id()],
            [
                'theme_name' => $validated['theme_name'],
                'custom_colors' => $validated['custom_colors'] ?? null,
                'preferences' => $validated['preferences'] ?? null,
                'is_active' => true
            ]
        );

        return response()->json(['success' => true]);
    }

    public function getUserTheme()
    {
        $userTheme = UserTheme::where('user_id', auth()->id())->first();
        return response()->json($userTheme);
    }

    public function createCustomTheme(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|unique:themes,name',
            'display_name' => 'required|string',
            'colors' => 'required|array',
            'is_default' => 'boolean'
        ]);

        $theme = Theme::create([
            'name' => $validated['name'],
            'display_name' => $validated['display_name'],
            'colors' => $validated['colors'],
            'is_default' => $validated['is_default'] ?? false,
            'is_active' => true
        ]);

        return response()->json($theme);
    }
}
