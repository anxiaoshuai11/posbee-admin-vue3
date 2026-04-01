const { spawn } = require('node:child_process');
const readline = require('node:readline');

const command =
    'volta run --node 20.19.0 --pnpm 10.33.0 turbo run serve --parallel --filter=posbee-h5-admin --filter=posbee-online';

const urls = {
    admin: { local: '', network: '' },
    product: { local: '', network: '' }
};

let summaryPrinted = false;

const stripAnsi = (text) => text.replace(/\u001b\[[0-9;]*m/g, '');
const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const CYAN = '\x1b[36m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';

const color = (text, code) => `${code}${text}${RESET}`;
const highlightUrl = (url) => color(url || '-', `${BOLD}${CYAN}`);

const printSummary = () => {
    if (!urls.admin.local || !urls.product.local) return;

    const lines = [
        '',
        color('========== DEV URL SUMMARY ==========', `${BOLD}${YELLOW}`),
        `${color('[admin]  ', `${BOLD}${GREEN}`)} Local   : ${highlightUrl(urls.admin.local)}`,
        `${color('[admin]  ', `${BOLD}${GREEN}`)} Network : ${highlightUrl(urls.admin.network)}`,
        `${color('[product]', `${BOLD}${GREEN}`)} Local   : ${highlightUrl(urls.product.local)}`,
        `${color('[product]', `${BOLD}${GREEN}`)} Network : ${highlightUrl(urls.product.network)}`,
        color('=====================================', `${BOLD}${YELLOW}`),
        ''
    ];

    process.stdout.write(lines.join('\n'));
    summaryPrinted = true;
};

const updateUrlsFromLine = (line) => {
    const cleanLine = stripAnsi(line);

    const adminLocal = cleanLine.match(/posbee-h5-admin:serve:.*Local:\s*(https?:\/\/\S+)/);
    if (adminLocal) urls.admin.local = adminLocal[1];

    const adminNetwork = cleanLine.match(/posbee-h5-admin:serve:.*Network:\s*(https?:\/\/\S+)/);
    if (adminNetwork) urls.admin.network = adminNetwork[1];

    const productLocal = cleanLine.match(/posbee-online:serve:.*Local:\s*(https?:\/\/\S+)/);
    if (productLocal) urls.product.local = productLocal[1];

    const productNetwork = cleanLine.match(/posbee-online:serve:.*Network:\s*(https?:\/\/\S+)/);
    if (productNetwork) urls.product.network = productNetwork[1];

    if (!summaryPrinted && urls.admin.local && urls.product.local) {
        printSummary();
    }
};

const child = spawn(command, {
    shell: true,
    stdio: ['inherit', 'pipe', 'pipe'],
    env: process.env
});

const pipeStream = (stream, writer) => {
    const rl = readline.createInterface({
        input: stream,
        crlfDelay: Infinity
    });

    rl.on('line', (line) => {
        writer(`${line}\n`);
        updateUrlsFromLine(line);
    });
};

pipeStream(child.stdout, (line) => process.stdout.write(line));
pipeStream(child.stderr, (line) => process.stderr.write(line));

process.on('SIGINT', () => {
    if (!summaryPrinted) printSummary();
    child.kill('SIGINT');
});

child.on('close', (code) => {
    process.exit(code ?? 0);
});
