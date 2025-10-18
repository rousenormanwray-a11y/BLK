#!/usr/bin/env node

/**
 * UI Enhancements Integration Script
 * 
 * This script helps integrate the new UI enhancement components
 * into existing OneShot app components.
 */

const fs = require('fs');
const path = require('path');

// Configuration
const COMPONENTS_TO_UPDATE = [
  'Dashboard.tsx',
  'Challenges.tsx', 
  'Shop.tsx',
  'Profile.tsx',
  'Leaderboard.tsx'
];

const UI_IMPORTS = {
  typography: [
    'PremiumTypography',
    'Heading1', 
    'Heading2',
    'Heading3',
    'BodyText',
    'LeadText',
    'CaptionText',
    'ButtonText',
    'NigerianHeading',
    'CulturalText'
  ],
  animations: [
    'NigerianLoadingAnimation',
    'EnhancedLoadingSpinner',
    'SuccessAnimation',
    'ErrorAnimation',
    'FloatingActionButton',
    'SkeletonLoader',
    'AnimatedProgressBar'
  ],
  cards: [
    'GlassCard',
    'AnimatedButton',
    'PremiumBadge'
  ]
};

// Helper function to read file content
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error.message);
    return null;
  }
}

// Helper function to write file content
function writeFile(filePath, content) {
  try {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Updated ${filePath}`);
  } catch (error) {
    console.error(`Error writing file ${filePath}:`, error.message);
  }
}

// Function to update component imports
function updateImports(content, componentPath) {
  const componentName = path.basename(componentPath, '.tsx');
  
  // Check if UI imports already exist
  if (content.includes('from \'../ui\'')) {
    console.log(`⚠️  ${componentName} already has UI imports`);
    return content;
  }

  // Find the last import statement
  const importLines = content.split('\n');
  let lastImportIndex = -1;
  
  for (let i = 0; i < importLines.length; i++) {
    if (importLines[i].startsWith('import ')) {
      lastImportIndex = i;
    }
  }

  if (lastImportIndex === -1) {
    console.log(`⚠️  No imports found in ${componentName}`);
    return content;
  }

  // Add UI imports
  const uiImports = [
    "import { ",
    "  PremiumTypography,",
    "  Heading1,",
    "  BodyText,",
    "  GlassCard,",
    "  AnimatedButton,",
    "  NigerianLoadingAnimation,",
    "  FloatingActionButton",
    "} from '../ui';"
  ].join('\n');

  // Insert after the last import
  importLines.splice(lastImportIndex + 1, 0, '', uiImports);
  
  return importLines.join('\n');
}

// Function to update headers to use new typography
function updateHeaders(content) {
  // Replace common header patterns
  const replacements = [
    {
      pattern: /<h1[^>]*className="[^"]*text-3xl[^"]*"[^>]*>([^<]+)<\/h1>/g,
      replacement: '<Heading1>$1</Heading1>'
    },
    {
      pattern: /<h2[^>]*className="[^"]*text-2xl[^"]*"[^>]*>([^<]+)<\/h2>/g,
      replacement: '<Heading2>$1</Heading2>'
    },
    {
      pattern: /<p[^>]*className="[^"]*text-oneshot-text-muted[^"]*"[^>]*>([^<]+)<\/p>/g,
      replacement: '<BodyText color="muted">$1</BodyText>'
    }
  ];

  let updatedContent = content;
  replacements.forEach(({ pattern, replacement }) => {
    updatedContent = updatedContent.replace(pattern, replacement);
  });

  return updatedContent;
}

// Function to update loading states
function updateLoadingStates(content) {
  // Replace PremiumLoadingSpinner with NigerianLoadingAnimation
  return content.replace(
    /<PremiumLoadingSpinner[^>]*\/>/g,
    '<NigerianLoadingAnimation />'
  );
}

// Function to update cards to use GlassCard
function updateCards(content) {
  // This is a more complex transformation that would need to be done manually
  // For now, just add a comment indicating where GlassCard could be used
  if (content.includes('<div className="bg-oneshot-card') && !content.includes('GlassCard')) {
    content += '\n\n{/* TODO: Consider replacing div cards with <GlassCard> for enhanced styling */}';
  }
  
  return content;
}

// Main integration function
function integrateComponent(componentPath) {
  const fullPath = path.join(__dirname, '..', 'src', 'components', componentPath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`⚠️  Component not found: ${fullPath}`);
    return;
  }

  console.log(`🔄 Integrating ${componentPath}...`);
  
  let content = readFile(fullPath);
  if (!content) return;

  // Apply transformations
  content = updateImports(content, componentPath);
  content = updateHeaders(content);
  content = updateLoadingStates(content);
  content = updateCards(content);

  // Write back to file
  writeFile(fullPath, content);
}

// Main execution
function main() {
  console.log('🚀 Starting UI Enhancements Integration...\n');

  COMPONENTS_TO_UPDATE.forEach(component => {
    integrateComponent(component);
  });

  console.log('\n✨ Integration complete!');
  console.log('\n📋 Next steps:');
  console.log('1. Review the updated components');
  console.log('2. Test the changes in your development environment');
  console.log('3. Manually update any remaining components as needed');
  console.log('4. Run tests to ensure everything works correctly');
  console.log('\n📖 See INTEGRATION_STEPS.md for detailed guidance');
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = {
  integrateComponent,
  updateImports,
  updateHeaders,
  updateLoadingStates,
  updateCards
};
