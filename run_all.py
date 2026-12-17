import http.server
import socketserver
import threading
import sys
import os
import json
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, format, *args):
        pass


def start_server():
    httpd = socketserver.TCPServer(('127.0.0.1', 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def find_browser_exe():
    candidates = [
        r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return None


def main():
    httpd, port = start_server()
    base_url = f'http://127.0.0.1:{port}'
    browser_exe = find_browser_exe()

    with sync_playwright() as p:
        launch_kwargs = {'headless': True}
        if browser_exe:
            launch_kwargs['executable_path'] = browser_exe
        browser = p.chromium.launch(**launch_kwargs)

        # 1. Run Unit Tests
        context = browser.new_context()
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'error' else None)

        page.goto(f'{base_url}/tests/unit_tests.html', wait_until='networkidle')
        page.wait_for_function('() => window.__UNIT_TEST_RESULTS__ !== undefined')
        unit_res = page.evaluate('() => window.__UNIT_TEST_RESULTS__')
        print(f"UNIT TESTS: {unit_res['passed']}/{unit_res['total']} passed, {unit_res['failed']} failed")
        if unit_res['failed'] > 0:
            for line in unit_res['log']:
                if line.startswith('FAIL'):
                    print('  ', line)
            sys.exit(1)
        if errors:
            print('UNIT TEST CONSOLE ERRORS:', errors)
            sys.exit(1)

        # 2. E2E Mobile RTL Walkthrough (390x844)
        mobile = browser.new_context(viewport={'width': 390, 'height': 844})
        mp = mobile.new_page()
        m_errors = []
        mp.on('pageerror', lambda err: m_errors.append(str(err)))
        mp.on('console', lambda msg: m_errors.append(msg.text) if msg.type == 'error' else None)

        mp.goto(f'{base_url}/index.html', wait_until='networkidle')
        mp.wait_for_selector('.hero-card')

        # Check no horizontal overflow on Home
        overflow = mp.evaluate('() => document.documentElement.scrollWidth > window.innerWidth')
        assert not overflow, 'Home has horizontal overflow on mobile!'

        # Click through Explain & open all 10 experiments using mobile bottom nav
        mp.click('#bottom-nav [data-nav="explain"]')
        mp.wait_for_selector('[data-open-exp]')
        exp_ids = mp.evaluate('() => Array.from(document.querySelectorAll("[data-open-exp]")).map(b => b.dataset.openExp)')
        assert len(exp_ids) == 10, f'Expected 10 explain cards, got {len(exp_ids)}'

        for eid in exp_ids:
            mp.click(f'[data-open-exp="{eid}"]')
            mp.wait_for_selector('#btn-practice-this')
            mp.wait_for_selector('.exp-diagram-svg')
            ov = mp.evaluate('() => document.documentElement.scrollWidth > window.innerWidth')
            assert not ov, f'Explain {eid} overflowed mobile viewport!'
            mp.click('#btn-back-explain')
            mp.wait_for_selector('[data-open-exp]')

        # Practice — No Graph: click through all 6 experiments & submit preset #1
        mp.click('#bottom-nav [data-nav="practice"]')
        mp.wait_for_selector('[data-mode="nograph"]')
        ng_ids = mp.evaluate('() => Array.from(document.querySelectorAll("[data-pick-exp]")).map(b => b.dataset.pickExp)')
        assert ng_ids == ['H1', 'H4', 'P5', 'P6', 'P7', 'P9'], f'Unexpected no-graph list: {ng_ids}'

        expected_p1 = {
            'H1': {'A': '١١،٣٤', 'K': '0.44'},
            'H4': {'s1': '0.088'},
            'P5': {'gamma': '0.0706'},
            'P6': {'m1': '0.020', 'm2': '0.0494', 'gamma1': '29.15'},
            'P7': {'v_avg': '0.299', 'eta': '0.107'},
            'P9': {'v1': '20.39', 'Q_theo': '57.80', 'Q_actual': '46.00'}
        }

        for eid in ng_ids:
            mp.click(f'[data-pick-exp="{eid}"]')
            mp.wait_for_selector('#practice-form')
            mp.wait_for_selector('.exp-diagram-svg')
            for k, val in expected_p1[eid].items():
                mp.fill(f'#pr-{k}', val)
            mp.click('#practice-form button[type="submit"]')
            mp.wait_for_selector('[data-feedback-status="ok"]')
            # Also test Random Generator
            mp.click('[data-ds="random"]')
            mp.wait_for_selector('.seed-chip')
            ov = mp.evaluate('() => document.documentElement.scrollWidth > window.innerWidth')
            assert not ov, f'Practice {eid} overflowed mobile viewport!'

        # Practice — Graph: click through all 4 experiments & verify SVG + answers
        mp.click('#bottom-nav [data-mode="graph"], [data-mode="graph"]')
        g_ids = mp.evaluate('() => Array.from(document.querySelectorAll("[data-pick-exp]")).map(b => b.dataset.pickExp)')
        assert g_ids == ['H5', 'H7', 'P2', 'P8'], f'Unexpected graph list: {g_ids}'

        expected_graph_p1 = {
            'H5': {'mp': '59'},
            'H7': {'Pa_cmHg': '80.3', 'Pa_1e5': '1.07'},
            'P2': {'slope': '4.03', 'g': '9.80'},
            'P8': {'slope': '6.07', 'eta': '1.28'}
        }

        for eid in g_ids:
            mp.click(f'[data-pick-exp="{eid}"]')
            mp.wait_for_selector('.graph-svg')
            for k, val in expected_graph_p1[eid].items():
                mp.fill(f'#pr-{k}', val)
            mp.click('#practice-form button[type="submit"]')
            mp.wait_for_selector('[data-feedback-status="ok"]')
            mp.click('[data-ds="random"]')
            mp.wait_for_selector('.graph-svg')
            ov = mp.evaluate('() => document.documentElement.scrollWidth > window.innerWidth')
            assert not ov, f'Graph Practice {eid} overflowed mobile viewport!'

        # Graph Lab standalone: paste CSV, load H5 preset, check stats, trigger PNG export
        mp.click('#bottom-nav [data-nav="graphlab"]')
        mp.wait_for_selector('#gl-paste-box')
        mp.fill('#gl-paste-box', '1, 2\n2, 4\n3, 6\n4, 8')
        mp.click('[data-action="apply-paste"]')
        slope_text = mp.text_content('[data-stat="slope"]')
        assert slope_text.strip() == '2', f'Expected slope 2 after CSV paste, got {slope_text}'
        mp.click('[data-preset-gl="H5"]')
        mp.wait_for_selector('.graph-svg')
        with mp.expect_download() as dl_info:
            mp.click('[data-action="export-png"]')
        assert dl_info.value.suggested_filename.endswith('.png'), 'Export should produce a .png file'

        # Exam Mode: start exam, verify 1 graph + 2 non-graph, fill answers, submit, verify history
        mp.click('#bottom-nav [data-nav="exam"]')
        mp.wait_for_selector('#btn-start-exam')
        mp.click('#btn-start-exam')
        mp.wait_for_selector('[data-exam-card="0"]')
        graph_count = mp.evaluate('() => document.querySelectorAll("[id^=exam-graph-]").length')
        assert graph_count == 1, f'Exam must have exactly 1 graph question, got {graph_count}'

        # Fill values in exam inputs to test grading & history persistence
        mp.evaluate('''() => {
            document.querySelectorAll('[data-exam-q]').forEach(i => { i.value = '1.5'; });
        }''')
        mp.click('#btn-submit-exam-bottom')
        mp.wait_for_selector('.history-chart-wrap')

        # Cheat sheet + Dark mode + English toggle
        mp.click('#btn-cheatsheet')
        mp.wait_for_selector('.trap-box')
        mp.click('#btn-theme')
        assert mp.evaluate('() => document.documentElement.dataset.theme') == 'dark'
        mp.click('#btn-lang')
        assert mp.evaluate('() => document.documentElement.dir') == 'ltr'

        if m_errors:
            print('MOBILE E2E CONSOLE ERRORS:', m_errors)
            sys.exit(1)

        # 3. Desktop check (1280x800) with desktop nav
        desktop = browser.new_context(viewport={'width': 1280, 'height': 800})
        dp = desktop.new_page()
        d_errors = []
        dp.on('pageerror', lambda err: d_errors.append(str(err)))
        dp.on('console', lambda msg: d_errors.append(msg.text) if msg.type == 'error' else None)
        dp.goto(f'{base_url}/index.html', wait_until='networkidle')
        dp.click('#desktop-nav [data-nav="graphlab"]')
        dp.wait_for_selector('.graph-svg')
        dp.click('#desktop-nav [data-nav="exam"]')
        dp.wait_for_selector('#btn-start-exam')
        assert not d_errors, f'Desktop console errors: {d_errors}'

        # 4. Direct file:// check (opening index.html by double-clicking on Windows)
        file_url = 'file:///' + os.path.join(ROOT, 'index.html').replace('\\', '/')
        fc = browser.new_context(viewport={'width': 390, 'height': 844})
        fp = fc.new_page()
        f_errors = []
        fp.on('pageerror', lambda err: f_errors.append(str(err)))
        fp.on('console', lambda msg: f_errors.append(msg.text) if msg.type == 'error' else None)
        fp.goto(file_url, wait_until='load')
        fp.wait_for_selector('.hero-card')
        fp.click('#bottom-nav [data-nav="explain"]')
        fp.wait_for_selector('[data-open-exp="H1"]')
        fp.click('[data-open-exp="H1"]')
        fp.wait_for_selector('#btn-practice-this')
        fp.click('#btn-practice-this')
        fp.wait_for_selector('#pr-A')
        fp.fill('#pr-A', '11.34')
        fp.fill('#pr-K', '0.44')
        fp.click('#practice-form button[type="submit"]')
        fp.wait_for_selector('[data-feedback-status="ok"]')
        fp.click('#bottom-nav [data-nav="exam"]')
        fp.wait_for_selector('#btn-start-exam')
        fp.click('#btn-start-exam')
        fp.wait_for_selector('[data-exam-card="0"]')
        assert not f_errors, f'file:// console errors: {f_errors}'

        print('E2E MOBILE + DESKTOP + FILE:// CHECKS: ALL PASSED (0 console errors, 0 horizontal overflows)')
        browser.close()

    httpd.shutdown()


if __name__ == '__main__':
    main()
