#!/usr/bin/env node
import { program } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../aron_jose.config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Intelligent Root Detection
// If running from 'dist/bin', go up 2 levels. If running from 'bin', go up 1 level.
const ROOT_DIR = __dirname.includes(`${path.sep}dist${path.sep}bin`)
  ? path.resolve(__dirname, '../..')
  : path.resolve(__dirname, '..');

program
  .version('1.0.0')
  .description('Easy-Create CLI - Scaffolding for Modern Web/Mobile Apps');

program
  .command('generate [template] [name]')
  .alias('g')
  .description('Generate a new project from a template')
  .action(async (templateArg, nameArg) => {
    console.log(chalk.bold.blue('🚀 Welcome to Easy-Create Scaffolder\n'));

    const choices = Object.entries(config.templates).map(([key, tpl]) => ({
      name: `${tpl.display} (${chalk.gray(tpl.framework)})`,
      value: key,
    }));

    let templateKey = templateArg;
    let projectName = nameArg;

    if (!templateKey) {
      const answers = await inquirer.prompt([
        {
          type: 'list',
          name: 'templateKey',
          message: 'Select a project template:',
          choices,
        },
      ]);
      templateKey = answers.templateKey;
    } else {
        // Validate provided template key
        if (!config.templates[templateKey]) {
            console.error(chalk.red(`Invalid template: ${templateKey}`));
            console.log('Available templates:');
            choices.forEach(c => console.log(` - ${c.value}  (${c.name})`));
            process.exit(1);
        }
    }

    if (!projectName) {
      const answers = await inquirer.prompt([
        {
          type: 'input',
          name: 'projectName',
          message: 'Project name:',
          default: 'my-app',
          validate: (input) => /^[a-z0-9-_]+$/.test(input) ? true : 'Project name may only include letters, numbers, dashes, and underscores.',
        },
      ]);
      projectName = answers.projectName;
    }

    // const { templateKey, projectName } = answers; // Removed as we handle this above
    const template = config.templates[templateKey];
    const targetDir = path.resolve(process.cwd(), projectName);

    if (fs.existsSync(targetDir)) {
      console.error(chalk.red(`\nError: Directory ${projectName} already exists!`));
      process.exit(1);
    }

    console.log(`\nRequested template: ${chalk.green(template.display)}`);
    console.log(`Creating project in: ${chalk.cyan(targetDir)}...\n`);

    try {
      // 1. Copy Base Template
      const templatePath = path.resolve(ROOT_DIR, template.scaffold.base);
      if (!fs.existsSync(templatePath)) {
        throw new Error(`Template source not found: ${templatePath}`);
      }
      
      console.log(chalk.yellow('Copying template files...'));
      await fs.copy(templatePath, targetDir);

      // 2. Inject Shared Code (The "Glue" Logic)
      console.log(chalk.yellow('Injecting shared source code...'));
      
      for (const sharedPath of template.scaffold.shared) {
        // sharedPath is like 'src/api' or '.env' relative to ROOT_DIR
        const sourcePath = path.resolve(ROOT_DIR, sharedPath);
        const destPath = path.resolve(targetDir, sharedPath);

        if (fs.existsSync(sourcePath)) {
          // Ensure destination directory exists if it's a directory we are copying
          // (fs-extra copy handles creating parent dirs, but let's be safe for single files)
           await fs.copy(sourcePath, destPath, { overwrite: true });
           console.log(`  - Injected: ${chalk.white(sharedPath)}`);
        } else {
            console.warn(chalk.gray(`  - Warning: Shared resource not found: ${sharedPath}`));
        }
      }

      // 3. Post-Generation Hooks
      if (config.hooks?.afterGenerate) {
        console.log(chalk.yellow('\nRunning post-generation hooks...'));
        await config.hooks.afterGenerate({
            template: templateKey,
            path: targetDir,
            runCommand: async (cmd: string) => {
                const { execSync } = await import('child_process');
                console.log(chalk.gray(`  > ${cmd}`));
                try {
                     execSync(cmd, { stdio: 'inherit', cwd: targetDir });
                } catch (e) {
                    console.error(chalk.red(`  x Command failed: ${cmd}`));
                }
            }
        });
      }

      console.log(chalk.bold.green(`\n✅ Project ${projectName} created successfully!`));
      console.log(`\nNext steps:`);
      console.log(`  cd ${projectName}`);
      console.log(`  ${template.scripts?.dev || 'npm run dev'}`);

    } catch (err: any) {
      console.error(chalk.red(`\nInstallation failed: ${err.message}`));
      process.exit(1);
    }
  });

program.parse(process.argv);
