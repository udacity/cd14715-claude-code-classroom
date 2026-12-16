
import * as dotenv from 'dotenv';
import { CodeReviewOrchestrator } from './orchestrator.js';
import { ReportGenerator, logger } from './utils/index.js';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

dotenv.config();

async function main() {
  const [owner, repo, prStr] = process.argv.slice(2);

  // Validate command-line arguments
  if (!owner || !repo || !prStr) {
    console.error('Usage: npm run dev <owner> <repo> <pr-number>');
    process.exitCode = 1;
    return;
  }

  const prNumber = Number(prStr);

  if (!Number.isInteger(prNumber) || prNumber <= 0) {
    console.error('Error: PR number must be a positive integer.');
    process.exitCode = 1;
    return;
  }

  // Validate authentication
  const hasAnthropicKey = Boolean(process.env.ANTHROPIC_API_KEY);

  const hasAwsCredentials =
    Boolean(process.env.AWS_ACCESS_KEY_ID) &&
    Boolean(process.env.AWS_SECRET_ACCESS_KEY);

  if (hasAwsCredentials) {
    if (!process.env.AWS_REGION) {
      console.error('Error: AWS_REGION is required for AWS Bedrock.');
      process.exitCode = 1;
      return;
    }

    console.log('🔐 Using AWS Bedrock authentication');
  } else if (hasAnthropicKey) {
    console.log('🔐 Using Anthropic API authentication');
  } else {
    console.error(
      'Authentication required: configure ANTHROPIC_API_KEY or AWS credentials.'
    );
    process.exitCode = 1;
    return;
  }

  // Validate model
  const model = process.env.ANTHROPIC_MODEL;

  if (!model) {
    console.error('Error: ANTHROPIC_MODEL is required.');
    process.exitCode = 1;
    return;
  }

  try {
    const orchestrator = new CodeReviewOrchestrator({ model });

    const report = await orchestrator.reviewPullRequest(
      owner,
      repo,
      prNumber
    );

    const reportGenerator = new ReportGenerator();

    await mkdir('reports', { recursive: true });

    const reportName = `${owner}-${repo}-pr-${prNumber}`;

    await writeFile(
      path.join('reports', `${reportName}.json`),
      reportGenerator.generateJSONReport(report),
      'utf-8'
    );

    await writeFile(
      path.join('reports', `${reportName}.md`),
      reportGenerator.generateMarkdownReport(report),
      'utf-8'
    );

    await writeFile(
      path.join('reports', `${reportName}.html`),
      reportGenerator.generateHTMLReport(report),
      'utf-8'
    );

    logger.info('All three reports generated successfully.');
    console.log('Reports saved in the reports/ directory.');
  } catch (error) {
    logger.error('Project execution failed:', error);
    process.exitCode = 1;
  }
}

main();
