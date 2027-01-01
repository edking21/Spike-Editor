const fs = require('fs');
const path = require('path');

function assert(condition, message) {
    if (!condition) {
        throw new Error(message);
    }
}

function extractLastInlineScript(html) {
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
    assert(scripts.length > 0, 'No inline <script> block found');
    return scripts[scripts.length - 1][1];
}

function extractInlineScripts(html) {
    return [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
}

function createMockWindow() {
    const windowObj = {
        console,
        prompt: () => '',
        alert: () => {},
        find: () => true,
        fetch: async () => ({ ok: false }),
        document: {
            body: {
                classList: {
                    toggle: () => {},
                    remove: () => {}
                }
            },
            addEventListener: () => {},
            getElementById: () => null,
            createElement: () => ({
                className: '',
                textContent: '',
                style: {},
                classList: { add: () => {} },
                setAttribute: () => {},
                appendChild: () => {},
                addEventListener: () => {}
            })
        }
    };

    windowObj.window = windowObj;
    return windowObj;
}

function runScript(code, windowObj, label) {
    try {
        const fn = new Function('window', 'document', code);
        fn(windowObj, windowObj.document);
    } catch (error) {
        throw new Error(`${label} failed: ${error.message}`);
    }
}

function main() {
    const repoRoot = path.resolve(__dirname, '..');
    const sharedJsPath = path.join(repoRoot, 'scripts', 'spike-shared.js');
    const indexPath = path.join(repoRoot, 'index.html');
    const trainingPath = path.join(repoRoot, 'training_camp.html');
    const trainingCopyToSitesPath = path.join(repoRoot, 'utils', 'training_camp_for_copy_to_sites.html');
    const classLibraryPath = path.join(repoRoot, 'challenges_library.html');
    const copyToSitesPath = path.join(repoRoot, 'utils', 'index_for_copy_to_sites.html');

    const sharedJs = fs.readFileSync(sharedJsPath, 'utf8');
    const indexHtml = fs.readFileSync(indexPath, 'utf8');
    const trainingHtml = fs.readFileSync(trainingPath, 'utf8');
    const trainingCopyToSitesHtml = fs.readFileSync(trainingCopyToSitesPath, 'utf8');
    const classLibraryHtml = fs.readFileSync(classLibraryPath, 'utf8');
    const copyToSitesHtml = fs.readFileSync(copyToSitesPath, 'utf8');

    const indexInlineScript = extractLastInlineScript(indexHtml);
    const trainingInlineScript = extractLastInlineScript(trainingHtml);
    const classLibraryInlineScript = extractLastInlineScript(classLibraryHtml);
    const copyToSitesInlineScripts = extractInlineScripts(copyToSitesHtml);

    const windowObj = createMockWindow();

    runScript(sharedJs, windowObj, 'spike-shared.js');

    assert(windowObj.SpikeShared, 'window.SpikeShared is missing');
    assert(typeof windowObj.SpikeShared.bootstrapPage === 'function', 'bootstrapPage is missing');

    const bootstrapResult = windowObj.SpikeShared.bootstrapPage({
        dropdownId: 'training-camp-dropdown',
        toggleDropdownFnName: 'toggleTrainingCampDropdown',
        closeDropdownFnName: 'closeTrainingCampDropdown'
    });

    assert(bootstrapResult.renderers, 'renderers missing from bootstrap result');
    assert(bootstrapResult.snippetData, 'snippetData missing from bootstrap result');
    const expectedGettingStartedLabels = [
        'Training Camp Robot Shuffle Getting Started',
        'Training Camp Round the Garage Getting Started',
        'Training Camp Hay Bale Getting Started',
        'Training Camp Sensors Getting Started',
        'Training Camp Maze Runner Getting Started',
        'Training Camp LineFollower Getting Started',
        'Training Camp LineCounter Getting Started'
    ];
    assert(
        bootstrapResult.snippetData[12]?.snippets?.map(snippet => snippet.buttonText).join('|') ===
            expectedGettingStartedLabels.join('|'),
        'Getting Started must contain all seven Training Camp snippets'
    );
    assert(
        bootstrapResult.snippetData[36]?.snippets?.find(snippet => snippet.id === 'linefollower1')?.textFile ===
            './Robotics/Line%20Follower/requirements.md',
        'Line Follower description must reference requirements.md'
    );
    assert(
        bootstrapResult.snippetData[38]?.snippets?.find(snippet => snippet.id === 'linecounter1')?.textFile ===
            './Robotics/Line%20Counter/requirements.md',
        'Line Counter description must reference requirements.md'
    );
    assert(
        bootstrapResult.colorUtils.getEmojiButton(37).label === 'Condition Sensors',
        'The new Condition Sensors category must be available'
    );
    assert(
        bootstrapResult.colorUtils.getEmojiButton(7).label === 'Function Sensors',
        'The existing Sensors category must remain the Function Sensors category'
    );
    assert(
        bootstrapResult.snippetData[37]?.snippets?.map(snippet => snippet.buttonText).join('|') ===
            'is blue condition|is pressed condition|is near condition|is near condition lambda',
        'Condition Sensors must contain the condition snippets'
    );
    assert(
        bootstrapResult.snippetData[37]?.snippets?.every(snippet => snippet.section === 'Condition Sensors'),
        'Condition Sensors buttons must render under the Condition Sensors heading'
    );
    assert(
        bootstrapResult.snippetData[7]?.snippets?.some(snippet => snippet.buttonText === 'is blue (function)'),
        'Function Sensors must retain the existing function snippets'
    );
    assert(
        bootstrapResult.snippetData[7]?.snippets?.every(snippet => snippet.section === 'Function Sensors'),
        'Function Sensors buttons must render under the Function Sensors heading'
    );
    assert(
        /mainEmojiGroupOrder\s*=\s*\[1,\s*2,\s*3,\s*4,\s*5,\s*6,\s*37,\s*7/.test(indexHtml),
        'Condition Sensors must appear immediately before Function Sensors'
    );
    for (const [label, html] of [
        ['Training Camp', trainingHtml],
        ['Training Camp copy-to-sites', trainingCopyToSitesHtml]
    ]) {
        const camp4Match = html.match(/camp4:\s*\{[\s\S]*?(?=\n\s*camp5:\s*\{)/);
        const camp4Config = camp4Match?.[0] || '';
        assert(
            camp4Config.includes("37: ['sensor1', 'sensor2', 'sensor3', 'sensor3a']"),
            `${label} must show condition snippets in Condition Sensors`
        );
        assert(
            camp4Config.includes("7: ['sensor4', 'sensor5', 'sensor6']"),
            `${label} must retain the function snippets in Function Sensors`
        );
        assert(
            /getEmojiButtons\(\[CAMP4_COMBINED_ID,\s*3,\s*6,\s*37,\s*7,\s*33,\s*12\]/.test(html),
            `${label} must include Condition Sensors before Function Sensors`
        );
    }
    assert(typeof windowObj.toggleMobileMenu === 'function', 'toggleMobileMenu was not bound');
    assert(typeof windowObj.closeMobileMenu === 'function', 'closeMobileMenu was not bound');
    assert(typeof windowObj.searchCurrentPage === 'function', 'searchCurrentPage was not bound');
    assert(typeof windowObj.toggleTrainingCampDropdown === 'function', 'toggleTrainingCampDropdown was not bound');
    assert(typeof windowObj.closeTrainingCampDropdown === 'function', 'closeTrainingCampDropdown was not bound');

    runScript(indexInlineScript, windowObj, 'index inline script');
    runScript(trainingInlineScript, windowObj, 'training inline script');
    runScript(classLibraryInlineScript, windowObj, 'class library inline script');

    assert(
        /<script\s+src="\.\/scripts\/spike-shared\.js"><\/script>/i.test(copyToSitesHtml),
        'Copy-to-sites page must load spike-shared.js'
    );
    const copyWindow = createMockWindow();
    runScript(sharedJs, copyWindow, 'copy-to-sites shared script');
    runScript(copyToSitesInlineScripts.at(-1), copyWindow, 'copy-to-sites page script');
    const copyToSitesSnippets = copyWindow.SpikeShared?.snippetData?.[12]?.snippets || [];
    const canonicalGettingStartedSnippets = bootstrapResult.snippetData[12].snippets;
    assert(
        copyToSitesSnippets.length === canonicalGettingStartedSnippets.length,
        'Copy-to-sites Getting Started must contain the same seven snippets'
    );
    canonicalGettingStartedSnippets.forEach((snippet, index) => {
        assert(
            copyToSitesSnippets[index]?.textPython === snippet.textPython,
            `Copy-to-sites ${snippet.id} Python must match the shared page`
        );
    });

    const displayedSnippets = [];
    windowObj.SpikeShared.bootstrapPage = () => ({
        renderers: {
            renderSnippetButtons: ({ snippets }) => displayedSnippets.push(...snippets)
        },
        snippetData: bootstrapResult.snippetData,
        colorUtils: bootstrapResult.colorUtils
    });
    const getIndexApi = new Function(
        'window',
        'document',
        `${indexInlineScript}\nreturn { refreshSnippets, mainEmojiGroupOrder };`
    );
    const indexApi = getIndexApi(windowObj, windowObj.document);
    assert(
        indexApi.mainEmojiGroupOrder.includes(37),
        'Condition Sensors must be rendered in the left-column category list'
    );
    indexApi.refreshSnippets(37);
    assert(
        displayedSnippets.map(snippet => snippet.buttonText).join('|') ===
            'is blue condition|is pressed condition|is near condition|is near condition lambda',
        'Selecting Condition Sensors must render its condition buttons'
    );
    displayedSnippets.length = 0;
    indexApi.refreshSnippets(12);
    assert(
        displayedSnippets.map(snippet => snippet.buttonText).join('|') ===
            expectedGettingStartedLabels.join('|'),
        'Selecting Getting Started must render all seven Training Camp buttons'
    );

    console.log('Smoke test passed: shared bootstrap + index/training/class scripts are valid.');
}

main();
