const fs = require('fs');

const file = 'src/components/landing/LandingPage.js';
let content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

const startIndex = 70; 
const endIndex = 612; 

const extractedLines = lines.slice(startIndex, endIndex);

let extractedCode = extractedLines.join('\n');
extractedCode = extractedCode.replace(/^const SPARKLE/m, 'export const SPARKLE');
extractedCode = extractedCode.replace(/^const FloatingSparkles/m, 'export const FloatingSparkles');
extractedCode = extractedCode.replace(/^const MagneticButton/m, 'export const MagneticButton');
extractedCode = extractedCode.replace(/^const AnimatedCounter/m, 'export const AnimatedCounter');
extractedCode = extractedCode.replace(/^const NeuralPattern/m, 'export const NeuralPattern');
extractedCode = extractedCode.replace(/^const FeatureCard/m, 'export const FeatureCard');
extractedCode = extractedCode.replace(/^const RevealHeading/m, 'export const RevealHeading');
extractedCode = extractedCode.replace(/^const SectionLabel/m, 'export const SectionLabel');
extractedCode = extractedCode.replace(/^const PipelineStep/m, 'export const PipelineStep');
extractedCode = extractedCode.replace(/^const TestimonialCard/m, 'export const TestimonialCard');
extractedCode = extractedCode.replace(/^const FaqItem/m, 'export const FaqItem');
extractedCode = extractedCode.replace(/^const UseCaseCard/m, 'export const UseCaseCard');

const sharedContent = `import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView, AnimatePresence, useTransform, useMotionValue } from 'framer-motion';
import { CheckCircle2, Plus } from 'lucide-react';

` + extractedCode;

fs.writeFileSync('src/components/landing/LandingShared.js', sharedContent);

lines.splice(startIndex, endIndex - startIndex);

lines.splice(5, 0, "import { FloatingSparkles, MagneticButton, AnimatedCounter, NeuralPattern, FeatureCard, RevealHeading, SectionLabel, PipelineStep, TestimonialCard, FaqItem, UseCaseCard } from './LandingShared';");

fs.writeFileSync(file, lines.join('\n'));
console.log('Refactor successful');
