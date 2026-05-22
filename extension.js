const vscode = require('vscode');

function activate(context) {
    console.log('DSA Visualizer Active');

    const disposable = vscode.commands.registerCommand('stackflex.start', () => {
        const editor = vscode.window.activeTextEditor;

        if (!editor) {
            vscode.window.showErrorMessage('Open a text editor with insert(value) calls first.');
            return;
        }

        const code = editor.document.getText();
        const regex = /insert\s*\(\s*(\d+)\s*\)/g;
        const steps = [];
        let match;

        while ((match = regex.exec(code)) !== null) {
            steps.push({
                type: 'insert',
                value: Number(match[1])
            });
        }

        if (steps.length === 0) {
            vscode.window.showInformationMessage('No insert(value) calls found in the current file.');
        }

        const panel = vscode.window.createWebviewPanel(
            'dsaVisualizer',
            'DSA Visualizer',
            vscode.ViewColumn.One,
            {
                enableScripts: true
            }
        );

        panel.webview.html = getWebviewContent(steps);
    });

    context.subscriptions.push(disposable);
}

function getWebviewContent(steps) {
    const stepCount = steps.length;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>DSA Visualizer</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #1e1e1e;
            color: #f3f3f3;
            padding: 16px;
        }
        h1 {
            margin-top: 0;
        }
        .step {
            background: #2a2d33;
            border: 1px solid #444;
            border-radius: 6px;
            margin: 8px 0;
            padding: 12px;
        }
        .empty {
            color: #999;
            margin-top: 16px;
        }
    </style>
</head>
<body>
    <h1>DSA Visualizer</h1>
    <p>Found ${stepCount} insert call(s).</p>
    <div id="output"></div>
    <script>
        const steps = ${JSON.stringify(steps)};
        const output = document.getElementById('output');

        if (steps.length === 0) {
            const message = document.createElement('div');
            message.className = 'empty';
            message.innerText = 'No insert(value) calls were parsed from the current file.';
            output.appendChild(message);
        } else {
            steps.forEach(step => {
                const div = document.createElement('div');
                div.className = 'step';
                div.innerText = 'Inserted: ' + step.value;
                output.appendChild(div);
            });
        }
    </script>
</body>
</html>`;
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};