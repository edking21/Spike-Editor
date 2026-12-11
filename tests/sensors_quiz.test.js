const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sharedScript = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'spike-shared.js'), 'utf8');

function openQuiz(pageUrl) {
    class Element {
        constructor(tag) {
            this.tag = tag;
            this.children = [];
            this.style = {};
            this.listeners = {};
            this.contentWindow = {};
        }
        appendChild(child) { this.children.push(child); }
        addEventListener(type, handler) { this.listeners[type] = handler; }
        setAttribute() {}
        remove() { this.removed = true; }
    }

    const host = new Element('div');
    const body = new Element('body');
    const document = {
        body,
        getElementById: () => host,
        createElement: tag => new Element(tag)
    };
    const listeners = {};
    const window = {
        location: new URL(pageUrl),
        addEventListener: (type, handler) => { listeners[type] = handler; },
        removeEventListener: type => { delete listeners[type]; }
    };
    vm.runInNewContext(sharedScript, { window, document, URL });
    window.SpikeShared.renderers.renderSnippetButtons({
        containerId: 'snippets',
        snippets: [{ id: 'challenge9', buttonText: 'Sensors Quiz' }]
    });
    host.children.find(element => element.className === 'snippet')
        .children[0].listeners.click();
    return { frame: body.children[0], close: body.children[1], listeners };
}

for (const [pageUrl, expectedUrl, expectedOrigin] of [
    ['file:///C:/project/training_camp.html', 'file:///C:/project/lessons/quiz.html', 'null'],
    ['http://localhost:3000/training_camp.html', 'http://localhost:3000/lessons/quiz.html', 'http://localhost:3000'],
    ['https://sites.google.com/example', 'https://edking21.github.io/Spike-Editor/lessons/quiz.html', 'https://edking21.github.io']
]) {
    const { frame, close, listeners } = openQuiz(pageUrl);
    assert.equal(frame.src, expectedUrl);
    const message = { source: frame.contentWindow, origin: expectedOrigin, data: { type: 'spike-editor-close-quiz' } };
    listeners.message({ ...message, origin: 'https://unexpected.example' });
    listeners.message({ ...message, source: {} });
    assert.equal(frame.removed, undefined);
    listeners.message(message);
    assert.equal(frame.removed, true);
    assert.equal(close.removed, true);
    assert.equal(listeners.message, undefined);
}

console.log('Sensors quiz URL and close-message tests passed.');
