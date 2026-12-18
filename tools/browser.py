"""Optional Edge checks with synthetic input only. Run from the repository root."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import math
import struct
import sys
import wave


def check_level(page):
    page.locator('#toggle').tap()
    page.wait_for_function("document.querySelector('#value').textContent === '60'")
    page.wait_for_function("document.querySelector('#elapsed').textContent === '00:01'")
    page.locator('#toggle').tap()
    assert page.locator('#average').inner_text() in ['59', '60']
    assert page.locator('#maximum').inner_text() == '60'
    assert page.locator('#toggle').get_attribute('data-mode') == 'resume'
    page.locator('#reset').tap()
    assert page.locator('#value').inner_text() == '--'


url = 'http://127.0.0.1:' + (sys.argv[1] if len(sys.argv) > 1 else '42693') + '/'
with sync_playwright() as pw, TemporaryDirectory() as folder:
    tone = Path(folder) / 'tone.wav'
    with wave.open(str(tone), 'wb') as f:
        f.setparams((1, 2, 48000, 0, 'NONE', ''))
        # 1 kHz, 0.01 RMS. Nominal model predicts 60 dB.
        f.writeframes(b''.join(struct.pack('<h', round(32768 * .01 * math.sqrt(2) *
                     math.sin(2 * math.pi * i / 48))) for i in range(48000)))
    browser = pw.chromium.launch(channel='msedge', args=[
        '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
        '--use-file-for-fake-audio-capture=' + str(tone)])
    ctx = browser.new_context(has_touch=True, locale='zh-TW', viewport={'width':390,'height':844})
    page = ctx.new_page()
    page.set_default_timeout(5500)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url)
    assert 'webSoundMeter' in page.title()
    assert page.locator('html').get_attribute('lang') == 'zh-TW'
    page.evaluate("navigator.serviceWorker.ready.then(() => true)")
    check_level(page)
    print('Live sample, pause, clear passed')
    page.select_option('#language', 'de')
    page.reload()
    assert page.locator('html').get_attribute('lang') == 'de'
    page.goto(url + '?lang=ja')
    assert page.locator('html').get_attribute('lang') == 'ja'
    page.goto(url)
    assert page.locator('html').get_attribute('lang') == 'de'
    page.select_option('#language', 'auto')
    assert page.locator('html').get_attribute('lang') == 'zh-TW'
    page.tap('#help')
    page.tap('summary')
    page.tap('#plus')
    page.tap('#close')
    page.reload()
    assert page.locator('#offset').text_content() == '+1 dB'
    page.tap('#toggle')
    page.wait_for_function("document.querySelector('#value').textContent === '61'")
    page.tap('#reset')
    page.wait_for_function("document.querySelector('#value').textContent === '61'")
    page.tap('#toggle')
    page.tap('#help')
    page.tap('summary')
    page.tap('#minus')
    page.tap('#close')
    assert page.locator('#value').text_content() == '60'
    print('Language, offset and live reset passed')
    standalone = Path(folder) / 'standalone' / 'webSoundMeter.html'
    standalone.parent.mkdir()
    for keys in ['Control+s', 'Meta+s', None]:
        with page.expect_download() as download:
            if keys:
                page.keyboard.press(keys)
            else:
                page.tap('#help')
                page.tap('#offline')
        download.value.save_as(standalone)
        assert standalone.read_bytes() == Path('offline.html').read_bytes()
    ctx.set_offline(True)
    page.reload()
    check_level(page)
    print('Downloads and offline cache passed')
    file_ctx = browser.new_context(has_touch=True, offline=True)
    local = file_ctx.new_page()
    local.set_default_timeout(5500)
    local.on('pageerror', lambda e: errors.append(str(e)))
    local.goto(standalone.as_uri())
    check_level(local)
    local.select_option('#language','ar')
    local.reload()
    assert local.locator('html').get_attribute('dir') == 'rtl'
    assert local.locator('pre').text_content().strip() == Path('LICENSE').read_text(encoding='utf-8').strip()
    print('Isolated offline file, language persistence and license passed')
    ctx.set_offline(False)
    page.reload()
    page.evaluate("""() => {
        navigator.mediaDevices.getUserMedia = async () => {
            throw new DOMException('No', 'NotAllowedError')
        };
    }""")
    page.tap('#toggle')
    assert page.evaluate("message === 'denied' && !session")
    page.evaluate("""() => {
        navigator.mediaDevices.getUserMedia = () => new Promise(resolve => window.grant = resolve);
    }""")
    page.tap('#toggle')
    page.tap('#toggle')
    page.evaluate("grant({getTracks:()=>[{stop:()=>window.released=true}]})")
    assert page.evaluate('window.released && !session')
    page.reload()
    page.tap('#toggle')
    page.wait_for_function("document.querySelector('#value').textContent === '60'")
    page.evaluate("""() => {
        window.track = session.stream.getAudioTracks()[0];
        Object.defineProperty(document, 'hidden', {value:true});
        document.dispatchEvent(new Event('visibilitychange'));
    }""")
    assert page.evaluate("window.track.readyState === 'ended' && !session")
    assert not errors, errors
    print('Permission denial, late grant and background release passed')
    browser.close()
