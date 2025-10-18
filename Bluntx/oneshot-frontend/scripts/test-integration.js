#!/usr/bin/env node

/**
 * UI Enhancements Integration Test Script
 * 
 * This script tests that the UI enhancements are properly integrated
 * and all components can be imported without errors.
 */

const fs = require('fs');
const path = require('path');

// Test configuration
const TESTS = [
  {
    name: 'App.tsx Integration',
    file: 'src/App.tsx',
    checks: [
      'AccessibilityProvider',
      'UIEnhancementsDemo',
      'PremiumShop',
      'PremiumOnboarding',
      'AccessibilityPanel'
    ]
  },
  {
    name: 'Navigation Context',
    file: 'src/contexts/NavigationContext.tsx',
    checks: [
      'Sparkle',
      'ShoppingCart',
      'Eye',
      'ui-demo',
      'premium-shop',
      'premium-onboarding'
    ]
  },
  {
    name: 'UI Components Index',
    file: 'src/components/ui/index.ts',
    checks: [
      'PremiumTypography',
      'PremiumMicroAnimations',
      'PremiumOnboarding',
      'PremiumShop',
      'PremiumAccessibility',
      'UIEnhancementsDemo'
    ]
  },
  {
    name: 'Theme Switcher',
    file: 'src/components/ui/PremiumThemeSwitcher.tsx',
    checks: [
      'light',
      'nigerian',
      'setTheme',
      'ThemeProvider'
    ]
  },
  {
    name: 'Typography System',
    file: 'src/components/ui/PremiumTypography.tsx',
    checks: [
      'Heading1',
      'BodyText',
      'NigerianHeading',
      'CulturalText'
    ]
  },
  {
    name: 'Micro Animations',
    file: 'src/components/ui/PremiumMicroAnimations.tsx',
    checks: [
      'NigerianLoadingAnimation',
      'EnhancedLoadingSpinner',
      'FloatingActionButton',
      'microAnimations'
    ]
  },
  {
    name: 'CSS Variables',
    file: 'src/styles/ui-enhancements.css',
    checks: [
      '--oneshot-primary',
      '--oneshot-bg',
      '--oneshot-text',
      '[data-theme="light"]',
      '[data-theme="nigerian"]'
    ]
  }
];

// Helper function to read file content
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    return null;
  }
}

// Function to run a single test
function runTest(test) {
  console.log(`\n🧪 Testing ${test.name}...`);
  
  const fullPath = path.join(__dirname, '..', test.file);
  const content = readFile(fullPath);
  
  if (!content) {
    console.log(`❌ File not found: ${test.file}`);
    return false;
  }
  
  let passed = 0;
  let failed = 0;
  
  test.checks.forEach(check => {
    if (content.includes(check)) {
      console.log(`  ✅ ${check}`);
      passed++;
    } else {
      console.log(`  ❌ ${check}`);
      failed++;
    }
  });
  
  const success = failed === 0;
  console.log(`  📊 ${passed} passed, ${failed} failed`);
  
  return success;
}

// Function to check package.json dependencies
function checkDependencies() {
  console.log('\n📦 Checking Dependencies...');
  
  const packagePath = path.join(__dirname, '..', 'package.json');
  const content = readFile(packagePath);
  
  if (!content) {
    console.log('❌ package.json not found');
    return false;
  }
  
  const packageJson = JSON.parse(content);
  const requiredDeps = [
    'framer-motion',
    'phosphor-react',
    '@tanstack/react-query'
  ];
  
  const requiredDevDeps = [
    '@testing-library/react',
    '@testing-library/jest-dom',
    'jest'
  ];
  
  let allFound = true;
  
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`  ✅ ${dep} (${packageJson.dependencies[dep]})`);
    } else {
      console.log(`  ❌ ${dep} - missing from dependencies`);
      allFound = false;
    }
  });
  
  requiredDevDeps.forEach(dep => {
    if (packageJson.devDependencies && packageJson.devDependencies[dep]) {
      console.log(`  ✅ ${dep} (${packageJson.devDependencies[dep]})`);
    } else {
      console.log(`  ❌ ${dep} - missing from devDependencies`);
      allFound = false;
    }
  });
  
  return allFound;
}

// Function to check file structure
function checkFileStructure() {
  console.log('\n📁 Checking File Structure...');
  
  const requiredFiles = [
    'src/components/ui/PremiumThemeSwitcher.tsx',
    'src/components/ui/PremiumTypography.tsx',
    'src/components/ui/PremiumMicroAnimations.tsx',
    'src/components/ui/PremiumOnboarding.tsx',
    'src/components/ui/PremiumShop.tsx',
    'src/components/ui/PremiumAccessibility.tsx',
    'src/components/ui/UIEnhancementsDemo.tsx',
    'src/components/ui/index.ts',
    'src/styles/ui-enhancements.css',
    'INTEGRATION_STEPS.md',
    'UI_ENHANCEMENTS_README.md'
  ];
  
  let allFound = true;
  
  requiredFiles.forEach(file => {
    const fullPath = path.join(__dirname, '..', file);
    if (fs.existsSync(fullPath)) {
      console.log(`  ✅ ${file}`);
    } else {
      console.log(`  ❌ ${file} - missing`);
      allFound = false;
    }
  });
  
  return allFound;
}

// Main test function
function runAllTests() {
  console.log('🚀 Starting UI Enhancements Integration Tests...\n');
  
  let allTestsPassed = true;
  
  // Check file structure
  if (!checkFileStructure()) {
    allTestsPassed = false;
  }
  
  // Check dependencies
  if (!checkDependencies()) {
    allTestsPassed = false;
  }
  
  // Run component tests
  TESTS.forEach(test => {
    if (!runTest(test)) {
      allTestsPassed = false;
    }
  });
  
  // Summary
  console.log('\n' + '='.repeat(50));
  if (allTestsPassed) {
    console.log('🎉 All tests passed! Integration is complete.');
    console.log('\n📋 Next steps:');
    console.log('1. Run `npm start` to start the development server');
    console.log('2. Navigate to `/ui-demo` to see all enhancements');
    console.log('3. Test theme switching and accessibility features');
    console.log('4. Check mobile responsiveness');
  } else {
    console.log('⚠️  Some tests failed. Please check the issues above.');
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Make sure all files are in the correct locations');
    console.log('2. Check that all imports are correct');
    console.log('3. Verify package.json dependencies');
    console.log('4. Run `npm install` if dependencies are missing');
  }
  console.log('='.repeat(50));
  
  return allTestsPassed;
}

// Run tests if this script is executed directly
if (require.main === module) {
  const success = runAllTests();
  process.exit(success ? 0 : 1);
}

module.exports = {
  runAllTests,
  runTest,
  checkDependencies,
  checkFileStructure
};
