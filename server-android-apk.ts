import { execFileSync } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { sanitizeAppOrigin } from './server-pc-installer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PACKAGE_NAME = 'com.jupiter2011.incident';
const APP_NAME = 'Jupiter 2011 Incident';
const RES_MIPMAP_IC_LAUNCHER = 0x7f010000;
const RES_STRING_APP_NAME = 0x7f020000;
const RES_STRING_APP_URL = 0x7f020001;

// ---------- Low-level binary helpers ----------

function u16(v: number): Buffer {
  const b = Buffer.allocUnsafe(2);
  b.writeUInt16LE(v & 0xffff, 0);
  return b;
}

function u32(v: number): Buffer {
  const b = Buffer.allocUnsafe(4);
  b.writeUInt32LE(v >>> 0, 0);
  return b;
}

function i32(v: number): Buffer {
  const b = Buffer.allocUnsafe(4);
  b.writeInt32LE(v | 0, 0);
  return b;
}

function u64(v: bigint): Buffer {
  const b = Buffer.allocUnsafe(8);
  b.writeBigUInt64LE(v, 0);
  return b;
}

function pad4(buf: Buffer): Buffer {
  const rem = buf.length & 3;
  if (rem === 0) return buf;
  return Buffer.concat([buf, Buffer.alloc(4 - rem)]);
}

function uleb128(value: number): Buffer {
  const bytes: number[] = [];
  let v = value >>> 0;
  do {
    let byte = v & 0x7f;
    v >>>= 7;
    if (v !== 0) byte |= 0x80;
    bytes.push(byte);
  } while (v !== 0);
  return Buffer.from(bytes);
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function adler32(buf: Buffer, startOffset = 0): number {
  const MOD = 65521;
  let a = 1;
  let b = 0;
  for (let i = startOffset; i < buf.length; i++) {
    a = (a + buf[i]) % MOD;
    b = (b + a) % MOD;
  }
  return ((b << 16) | a) >>> 0;
}

// ---------- ResStringPool (UTF-16LE, flags = 0) ----------

function buildResStringPoolUtf16(strings: string[]): Buffer {
  const offsets: number[] = [];
  const encodedParts: Buffer[] = [];
  let cursor = 0;

  for (const s of strings) {
    offsets.push(cursor);
    const charLen = s.length;
    const lenBuf =
      charLen < 0x8000
        ? u16(charLen)
        : Buffer.concat([u16(((charLen >> 16) & 0x7fff) | 0x8000), u16(charLen & 0xffff)]);
    const strBuf = Buffer.from(s, 'utf16le');
    const nullBuf = Buffer.alloc(2);
    const item = Buffer.concat([lenBuf, strBuf, nullBuf]);
    encodedParts.push(item);
    cursor += item.length;
  }

  const rawData = pad4(Buffer.concat(encodedParts));
  const headerSize = 28;
  const offsetsBuf = Buffer.concat(offsets.map((off) => u32(off)));
  const stringsStart = headerSize + offsetsBuf.length;
  const totalSize = stringsStart + rawData.length;

  return Buffer.concat([
    u16(0x0001), // RES_STRING_POOL_TYPE
    u16(headerSize),
    u32(totalSize),
    u32(strings.length), // stringCount
    u32(0), // styleCount
    u32(0), // flags (UTF-16LE)
    u32(stringsStart),
    u32(0), // stylesStart
    offsetsBuf,
    rawData,
  ]);
}

// ---------- AndroidManifest.xml (Binary AXML) ----------

interface AxmlAttr {
  ns: string | null;
  name: string;
  resId?: number;
  rawStr: string | null;
  valueType: number; // Res_value.dataType
  valueData: number; // uint32 or string index
}

interface AxmlNode {
  tag: string;
  attrs: AxmlAttr[];
  children: AxmlNode[];
}

function buildAndroidManifestAxml(): Buffer {
  const ANDROID_NS = 'http://schemas.android.com/apk/res/android';

  // Manifest attributes (ordered so Android framework resource IDs match pool indices 0..N-1)
  const mappedNames: Array<{ name: string; resId: number }> = [
    { name: 'theme', resId: 0x01010000 },
    { name: 'label', resId: 0x01010001 },
    { name: 'icon', resId: 0x01010002 },
    { name: 'name', resId: 0x01010003 },
    { name: 'exported', resId: 0x01010010 },
    { name: 'configChanges', resId: 0x0101001f },
    { name: 'minSdkVersion', resId: 0x0101020c },
    { name: 'versionCode', resId: 0x0101021b },
    { name: 'versionName', resId: 0x0101021c },
    { name: 'targetSdkVersion', resId: 0x01010270 },
    { name: 'hardwareAccelerated', resId: 0x010102d3 },
    { name: 'usesCleartextTraffic', resId: 0x010104ec },
  ];

  const stringPoolList: string[] = [];
  const stringMap = new Map<string, number>();

  const intern = (s: string): number => {
    const existing = stringMap.get(s);
    if (existing !== undefined) return existing;
    const idx = stringPoolList.length;
    stringPoolList.push(s);
    stringMap.set(s, idx);
    return idx;
  };

  for (const m of mappedNames) {
    intern(m.name);
  }

  intern('android');
  intern(ANDROID_NS);

  const TYPE_REFERENCE = 0x01;
  const TYPE_STRING = 0x03;
  const TYPE_INT_DEC = 0x10;
  const TYPE_INT_HEX = 0x11;
  const TYPE_INT_BOOLEAN = 0x12;

  const root: AxmlNode = {
    tag: 'manifest',
    attrs: [
      {
        ns: ANDROID_NS,
        name: 'versionCode',
        resId: 0x0101021b,
        rawStr: null,
        valueType: TYPE_INT_DEC,
        valueData: 1,
      },
      {
        ns: ANDROID_NS,
        name: 'versionName',
        resId: 0x0101021c,
        rawStr: '1.0.0',
        valueType: TYPE_STRING,
        valueData: 0,
      },
      {
        ns: null,
        name: 'package',
        rawStr: PACKAGE_NAME,
        valueType: TYPE_STRING,
        valueData: 0,
      },
    ],
    children: [
      {
        tag: 'uses-sdk',
        attrs: [
          {
            ns: ANDROID_NS,
            name: 'minSdkVersion',
            resId: 0x0101020c,
            rawStr: null,
            valueType: TYPE_INT_DEC,
            valueData: 24,
          },
          {
            ns: ANDROID_NS,
            name: 'targetSdkVersion',
            resId: 0x01010270,
            rawStr: null,
            valueType: TYPE_INT_DEC,
            valueData: 34,
          },
        ],
        children: [],
      },
      {
        tag: 'uses-permission',
        attrs: [
          {
            ns: ANDROID_NS,
            name: 'name',
            resId: 0x01010003,
            rawStr: 'android.permission.INTERNET',
            valueType: TYPE_STRING,
            valueData: 0,
          },
        ],
        children: [],
      },
      {
        tag: 'uses-permission',
        attrs: [
          {
            ns: ANDROID_NS,
            name: 'name',
            resId: 0x01010003,
            rawStr: 'android.permission.ACCESS_NETWORK_STATE',
            valueType: TYPE_STRING,
            valueData: 0,
          },
        ],
        children: [],
      },
      {
        tag: 'application',
        attrs: [
          {
            ns: ANDROID_NS,
            name: 'theme',
            resId: 0x01010000,
            rawStr: null,
            valueType: TYPE_REFERENCE,
            valueData: 0x01030007, // @android:style/Theme.NoTitleBar.Fullscreen
          },
          {
            ns: ANDROID_NS,
            name: 'label',
            resId: 0x01010001,
            rawStr: null,
            valueType: TYPE_REFERENCE,
            valueData: RES_STRING_APP_NAME,
          },
          {
            ns: ANDROID_NS,
            name: 'icon',
            resId: 0x01010002,
            rawStr: null,
            valueType: TYPE_REFERENCE,
            valueData: RES_MIPMAP_IC_LAUNCHER,
          },
          {
            ns: ANDROID_NS,
            name: 'hardwareAccelerated',
            resId: 0x010102d3,
            rawStr: null,
            valueType: TYPE_INT_BOOLEAN,
            valueData: 0xffffffff,
          },
          {
            ns: ANDROID_NS,
            name: 'usesCleartextTraffic',
            resId: 0x010104ec,
            rawStr: null,
            valueType: TYPE_INT_BOOLEAN,
            valueData: 0xffffffff,
          },
        ],
        children: [
          {
            tag: 'activity',
            attrs: [
              {
                ns: ANDROID_NS,
                name: 'theme',
                resId: 0x01010000,
                rawStr: null,
                valueType: TYPE_REFERENCE,
                valueData: 0x01030007,
              },
              {
                ns: ANDROID_NS,
                name: 'name',
                resId: 0x01010003,
                rawStr: `${PACKAGE_NAME}.MainActivity`,
                valueType: TYPE_STRING,
                valueData: 0,
              },
              {
                ns: ANDROID_NS,
                name: 'exported',
                resId: 0x01010010,
                rawStr: null,
                valueType: TYPE_INT_BOOLEAN,
                valueData: 0xffffffff,
              },
              {
                ns: ANDROID_NS,
                name: 'configChanges',
                resId: 0x0101001f,
                rawStr: null,
                valueType: TYPE_INT_HEX,
                valueData: 0x00000da0, // keyboardHidden | orientation | screenLayout | screenSize | smallestScreenSize
              },
            ],
            children: [
              {
                tag: 'intent-filter',
                attrs: [],
                children: [
                  {
                    tag: 'action',
                    attrs: [
                      {
                        ns: ANDROID_NS,
                        name: 'name',
                        resId: 0x01010003,
                        rawStr: 'android.intent.action.MAIN',
                        valueType: TYPE_STRING,
                        valueData: 0,
                      },
                    ],
                    children: [],
                  },
                  {
                    tag: 'category',
                    attrs: [
                      {
                        ns: ANDROID_NS,
                        name: 'name',
                        resId: 0x01010003,
                        rawStr: 'android.intent.category.LAUNCHER',
                        valueType: TYPE_STRING,
                        valueData: 0,
                      },
                    ],
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  // Pre-intern all node strings
  const collectStrings = (node: AxmlNode) => {
    intern(node.tag);
    for (const a of node.attrs) {
      intern(a.name);
      if (a.rawStr !== null) {
        const idx = intern(a.rawStr);
        if (a.valueType === TYPE_STRING) {
          a.valueData = idx;
        }
      }
    }
    for (const c of node.children) collectStrings(c);
  };
  collectStrings(root);

  const stringPoolChunk = buildResStringPoolUtf16(stringPoolList);
  const resMapChunk = Buffer.concat([
    u16(0x0180), // RES_XML_RESOURCE_MAP_TYPE
    u16(8),
    u32(8 + mappedNames.length * 4),
    ...mappedNames.map((m) => u32(m.resId)),
  ]);

  const xmlChunks: Buffer[] = [];
  let lineNum = 1;
  const prefixIdx = intern('android');
  const uriIdx = intern(ANDROID_NS);

  // Start Namespace
  xmlChunks.push(
    Buffer.concat([
      u16(0x0100), // RES_XML_START_NAMESPACE_TYPE
      u16(16),
      u32(24),
      u32(lineNum++),
      i32(-1),
      u32(prefixIdx),
      u32(uriIdx),
    ]),
  );

  const emitNode = (node: AxmlNode) => {
    const curLine = lineNum++;
    const nameIdx = intern(node.tag);
    const attrBuffers: Buffer[] = [];
    for (const a of node.attrs) {
      const aNsIdx = a.ns ? intern(a.ns) : -1;
      const aNameIdx = intern(a.name);
      const aRawIdx = a.rawStr !== null ? intern(a.rawStr) : -1;
      attrBuffers.push(
        Buffer.concat([
          i32(aNsIdx),
          u32(aNameIdx),
          i32(aRawIdx),
          u16(8), // Res_value size
          Buffer.from([0, a.valueType]), // res0, dataType
          u32(a.valueData),
        ]),
      );
    }

    const startChunkSize = 16 + 20 + attrBuffers.length * 20;
    xmlChunks.push(
      Buffer.concat([
        u16(0x0102), // RES_XML_START_ELEMENT_TYPE
        u16(16),
        u32(startChunkSize),
        u32(curLine),
        i32(-1), // comment
        i32(-1), // ns
        u32(nameIdx),
        u16(20), // attributeStart
        u16(20), // attributeSize
        u16(attrBuffers.length),
        u16(0), // idIndex
        u16(0), // classIndex
        u16(0), // styleIndex
        ...attrBuffers,
      ]),
    );

    for (const c of node.children) emitNode(c);

    xmlChunks.push(
      Buffer.concat([
        u16(0x0103), // RES_XML_END_ELEMENT_TYPE
        u16(16),
        u32(24),
        u32(lineNum++),
        i32(-1),
        i32(-1),
        u32(nameIdx),
      ]),
    );
  };

  emitNode(root);

  // End Namespace
  xmlChunks.push(
    Buffer.concat([
      u16(0x0101), // RES_XML_END_NAMESPACE_TYPE
      u16(16),
      u32(24),
      u32(lineNum++),
      i32(-1),
      u32(prefixIdx),
      u32(uriIdx),
    ]),
  );

  const body = Buffer.concat([stringPoolChunk, resMapChunk, ...xmlChunks]);
  const header = Buffer.concat([
    u16(0x0003), // RES_XML_TYPE
    u16(8),
    u32(8 + body.length),
  ]);
  return Buffer.concat([header, body]);
}

// ---------- resources.arsc ----------

function buildResourcesArsc(appUrl: string): Buffer {
  const iconPath = 'res/mipmap-xxxhdpi-v4/ic_launcher.png';
  const globalPool = buildResStringPoolUtf16([iconPath, APP_NAME, appUrl]);

  const typePool = buildResStringPoolUtf16(['mipmap', 'string']);
  const keyPool = buildResStringPoolUtf16(['ic_launcher', 'app_name', 'app_url']);

  // Helper for ResTable_config (56 bytes minimal standard config)
  const defaultConfig = Buffer.alloc(56);
  defaultConfig.writeUInt32LE(56, 0);

  // Build simple ResTable_type chunk
  const buildSimpleTypeChunk = (
    typeId: number,
    entries: Array<{ keyIdx: number; strIdx: number }>,
  ): Buffer => {
    const headerSize = 20 + defaultConfig.length; // 76 bytes
    const offsetsBuf: Buffer[] = [];
    const entryBodies: Buffer[] = [];
    let dataCursor = 0;

    for (const e of entries) {
      offsetsBuf.push(u32(dataCursor));
      // ResTable_entry (8 bytes) + Res_value (8 bytes) = 16 bytes
      const entryBuf = Buffer.concat([
        u16(8), // size
        u16(0), // flags
        u32(e.keyIdx),
        u16(8), // Res_value size
        Buffer.from([0, 0x03]), // res0, TYPE_STRING
        u32(e.strIdx),
      ]);
      entryBodies.push(entryBuf);
      dataCursor += entryBuf.length;
    }

    const entriesStart = headerSize + offsetsBuf.length * 4;
    const body = Buffer.concat([...offsetsBuf, ...entryBodies]);
    const totalSize = headerSize + body.length;

    const header = Buffer.concat([
      u16(0x0201), // RES_TABLE_TYPE_TYPE
      u16(headerSize),
      u32(totalSize),
      Buffer.from([typeId, 0, 0, 0]), // id, flags, reserved(2)
      u32(entries.length),
      u32(entriesStart),
      defaultConfig,
    ]);
    return Buffer.concat([header, body]);
  };

  const buildTypeSpec = (typeId: number, count: number): Buffer => {
    const flags = Buffer.alloc(count * 4); // 0 = default config invariant
    return Buffer.concat([
      u16(0x0202), // RES_TABLE_TYPE_SPEC_TYPE
      u16(16),
      u32(16 + flags.length),
      Buffer.from([typeId, 0, 0, 0]),
      u32(count),
      flags,
    ]);
  };

  // Type 1: mipmap (ic_launcher) -> global string index 0
  const mipmapSpec = buildTypeSpec(1, 1);
  const mipmapType = buildSimpleTypeChunk(1, [{ keyIdx: 0, strIdx: 0 }]);

  // Type 2: string (app_name -> 1, app_url -> 2)
  const stringSpec = buildTypeSpec(2, 2);
  const stringType = buildSimpleTypeChunk(2, [
    { keyIdx: 1, strIdx: 1 },
    { keyIdx: 2, strIdx: 2 },
  ]);

  const pkgHeaderSize = 288;
  const pkgNameBuf = Buffer.alloc(256);
  Buffer.from(PACKAGE_NAME, 'utf16le').copy(pkgNameBuf);

  const typeStringsOffset = pkgHeaderSize;
  const keyStringsOffset = pkgHeaderSize + typePool.length;
  const pkgBody = Buffer.concat([
    typePool,
    keyPool,
    mipmapSpec,
    mipmapType,
    stringSpec,
    stringType,
  ]);
  const pkgTotalSize = pkgHeaderSize + pkgBody.length;

  const pkgHeader = Buffer.concat([
    u16(0x0200), // RES_TABLE_PACKAGE_TYPE
    u16(pkgHeaderSize),
    u32(pkgTotalSize),
    u32(0x7f), // package id
    pkgNameBuf,
    u32(typeStringsOffset),
    u32(2), // lastPublicType
    u32(keyStringsOffset),
    u32(3), // lastPublicKey
    u32(0), // typeIdOffset
  ]);

  const tableBody = Buffer.concat([globalPool, pkgHeader, pkgBody]);
  const tableHeader = Buffer.concat([
    u16(0x0002), // RES_TABLE_TYPE
    u16(12),
    u32(12 + tableBody.length),
    u32(1), // packageCount
  ]);

  return Buffer.concat([tableHeader, tableBody]);
}

// ---------- classes.dex (dex 035 compiler for MainActivity WebView shell) ----------

interface DexFieldSpec {
  cls: string;
  type: string;
  name: string;
}

interface DexMethodSpec {
  cls: string;
  ret: string;
  params: string[];
  name: string;
}

interface DexCodeSpec {
  method: DexMethodSpec;
  accessFlags: number;
  registers: number;
  ins: number;
  outs: number;
  insns: number[];
}

function buildMainActivityDex(): Buffer {
  const CLASS_DESC = 'Lcom/jupiter2011/incident/MainActivity;';
  const ACTIVITY_DESC = 'Landroid/app/Activity;';
  const WEBVIEW_DESC = 'Landroid/webkit/WebView;';
  const WEBSETTINGS_DESC = 'Landroid/webkit/WebSettings;';
  const WEBVIEWCLIENT_DESC = 'Landroid/webkit/WebViewClient;';
  const WEBCHROMECLIENT_DESC = 'Landroid/webkit/WebChromeClient;';
  const WINDOW_DESC = 'Landroid/view/Window;';
  const VIEW_DESC = 'Landroid/view/View;';
  const BUNDLE_DESC = 'Landroid/os/Bundle;';
  const CONTEXT_DESC = 'Landroid/content/Context;';
  const STRING_DESC = 'Ljava/lang/String;';

  const fieldWebView: DexFieldSpec = {
    cls: CLASS_DESC,
    type: WEBVIEW_DESC,
    name: 'webView',
  };

  const mActivityInit: DexMethodSpec = { cls: ACTIVITY_DESC, ret: 'V', params: [], name: '<init>' };
  const mActivityOnCreate: DexMethodSpec = { cls: ACTIVITY_DESC, ret: 'V', params: [BUNDLE_DESC], name: 'onCreate' };
  const mActivityReqWindowFeature: DexMethodSpec = { cls: ACTIVITY_DESC, ret: 'Z', params: ['I'], name: 'requestWindowFeature' };
  const mActivityGetWindow: DexMethodSpec = { cls: ACTIVITY_DESC, ret: WINDOW_DESC, params: [], name: 'getWindow' };
  const mActivitySetContentView: DexMethodSpec = { cls: ACTIVITY_DESC, ret: 'V', params: [VIEW_DESC], name: 'setContentView' };
  const mActivityGetString: DexMethodSpec = { cls: ACTIVITY_DESC, ret: STRING_DESC, params: ['I'], name: 'getString' };
  const mActivityOnBackPressed: DexMethodSpec = { cls: ACTIVITY_DESC, ret: 'V', params: [], name: 'onBackPressed' };

  const mWindowAddFlags: DexMethodSpec = { cls: WINDOW_DESC, ret: 'V', params: ['I'], name: 'addFlags' };
  const mWindowGetDecorView: DexMethodSpec = { cls: WINDOW_DESC, ret: VIEW_DESC, params: [], name: 'getDecorView' };
  const mViewSetSysUi: DexMethodSpec = { cls: VIEW_DESC, ret: 'V', params: ['I'], name: 'setSystemUiVisibility' };

  const mWebViewInit: DexMethodSpec = { cls: WEBVIEW_DESC, ret: 'V', params: [CONTEXT_DESC], name: '<init>' };
  const mWebViewGetSettings: DexMethodSpec = { cls: WEBVIEW_DESC, ret: WEBSETTINGS_DESC, params: [], name: 'getSettings' };
  const mWebViewSetClient: DexMethodSpec = { cls: WEBVIEW_DESC, ret: 'V', params: [WEBVIEWCLIENT_DESC], name: 'setWebViewClient' };
  const mWebViewSetChromeClient: DexMethodSpec = { cls: WEBVIEW_DESC, ret: 'V', params: [WEBCHROMECLIENT_DESC], name: 'setWebChromeClient' };
  const mWebViewLoadUrl: DexMethodSpec = { cls: WEBVIEW_DESC, ret: 'V', params: [STRING_DESC], name: 'loadUrl' };
  const mWebViewCanGoBack: DexMethodSpec = { cls: WEBVIEW_DESC, ret: 'Z', params: [], name: 'canGoBack' };
  const mWebViewGoBack: DexMethodSpec = { cls: WEBVIEW_DESC, ret: 'V', params: [], name: 'goBack' };

  const mSettingsJs: DexMethodSpec = { cls: WEBSETTINGS_DESC, ret: 'V', params: ['Z'], name: 'setJavaScriptEnabled' };
  const mSettingsDom: DexMethodSpec = { cls: WEBSETTINGS_DESC, ret: 'V', params: ['Z'], name: 'setDomStorageEnabled' };
  const mSettingsDb: DexMethodSpec = { cls: WEBSETTINGS_DESC, ret: 'V', params: ['Z'], name: 'setDatabaseEnabled' };
  const mSettingsMedia: DexMethodSpec = { cls: WEBSETTINGS_DESC, ret: 'V', params: ['Z'], name: 'setMediaPlaybackRequiresUserGesture' };
  const mSettingsWide: DexMethodSpec = { cls: WEBSETTINGS_DESC, ret: 'V', params: ['Z'], name: 'setUseWideViewPort' };
  const mSettingsOverview: DexMethodSpec = { cls: WEBSETTINGS_DESC, ret: 'V', params: ['Z'], name: 'setLoadWithOverviewMode' };

  const mWebViewClientInit: DexMethodSpec = { cls: WEBVIEWCLIENT_DESC, ret: 'V', params: [], name: '<init>' };
  const mWebChromeClientInit: DexMethodSpec = { cls: WEBCHROMECLIENT_DESC, ret: 'V', params: [], name: '<init>' };

  const mMainInit: DexMethodSpec = { cls: CLASS_DESC, ret: 'V', params: [], name: '<init>' };
  const mMainOnCreate: DexMethodSpec = { cls: CLASS_DESC, ret: 'V', params: [BUNDLE_DESC], name: 'onCreate' };
  const mMainOnBackPressed: DexMethodSpec = { cls: CLASS_DESC, ret: 'V', params: [], name: 'onBackPressed' };

  const allFields = [fieldWebView];
  const allMethods = [
    mActivityInit,
    mActivityOnCreate,
    mActivityReqWindowFeature,
    mActivityGetWindow,
    mActivitySetContentView,
    mActivityGetString,
    mActivityOnBackPressed,
    mWindowAddFlags,
    mWindowGetDecorView,
    mViewSetSysUi,
    mWebViewInit,
    mWebViewGetSettings,
    mWebViewSetClient,
    mWebViewSetChromeClient,
    mWebViewLoadUrl,
    mWebViewCanGoBack,
    mWebViewGoBack,
    mSettingsJs,
    mSettingsDom,
    mSettingsDb,
    mSettingsMedia,
    mSettingsWide,
    mSettingsOverview,
    mWebViewClientInit,
    mWebChromeClientInit,
    mMainInit,
    mMainOnCreate,
    mMainOnBackPressed,
  ];

  const shortyFor = (ret: string, params: string[]) => {
    const mapChar = (t: string) => (t.length === 1 ? t : 'L');
    return mapChar(ret) + params.map(mapChar).join('');
  };

  // Collect all strings & types
  const stringSet = new Set<string>([CLASS_DESC, ACTIVITY_DESC]);
  const typeSet = new Set<string>([CLASS_DESC, ACTIVITY_DESC]);

  for (const f of allFields) {
    stringSet.add(f.cls);
    stringSet.add(f.type);
    stringSet.add(f.name);
    typeSet.add(f.cls);
    typeSet.add(f.type);
  }
  for (const m of allMethods) {
    stringSet.add(m.cls);
    stringSet.add(m.ret);
    stringSet.add(m.name);
    stringSet.add(shortyFor(m.ret, m.params));
    typeSet.add(m.cls);
    typeSet.add(m.ret);
    for (const p of m.params) {
      stringSet.add(p);
      typeSet.add(p);
    }
  }

  // Sort strings strictly by UTF-8 byte order (ASCII is identical to UTF-16 code point order)
  const strings = Array.from(stringSet).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const strIdx = (s: string) => {
    const i = strings.indexOf(s);
    if (i < 0) throw new Error(`Missing DEX string: ${s}`);
    return i;
  };

  // Sort type_ids by descriptor_idx (ascending)
  const types = Array.from(typeSet).sort((a, b) => strIdx(a) - strIdx(b));
  const typeIdx = (t: string) => {
    const i = types.indexOf(t);
    if (i < 0) throw new Error(`Missing DEX type: ${t}`);
    return i;
  };

  // Deduplicate and sort proto_ids by return_type_idx, then param type_idxs
  interface ProtoEntry {
    key: string;
    shortyIdx: number;
    retIdx: number;
    paramIdxs: number[];
  }
  const protoMap = new Map<string, ProtoEntry>();
  for (const m of allMethods) {
    const key = `${m.ret}(${m.params.join(',')})`;
    if (!protoMap.has(key)) {
      protoMap.set(key, {
        key,
        shortyIdx: strIdx(shortyFor(m.ret, m.params)),
        retIdx: typeIdx(m.ret),
        paramIdxs: m.params.map((p) => typeIdx(p)),
      });
    }
  }
  const protos = Array.from(protoMap.values()).sort((a, b) => {
    if (a.retIdx !== b.retIdx) return a.retIdx - b.retIdx;
    const minLen = Math.min(a.paramIdxs.length, b.paramIdxs.length);
    for (let i = 0; i < minLen; i++) {
      if (a.paramIdxs[i] !== b.paramIdxs[i]) return a.paramIdxs[i] - b.paramIdxs[i];
    }
    return a.paramIdxs.length - b.paramIdxs.length;
  });
  const protoIdx = (ret: string, params: string[]) => {
    const key = `${ret}(${params.join(',')})`;
    const i = protos.findIndex((p) => p.key === key);
    if (i < 0) throw new Error(`Missing DEX proto: ${key}`);
    return i;
  };

  // Sort field_ids by class_idx, name_idx, type_idx
  const fields = [...allFields].sort((a, b) => {
    const dc = typeIdx(a.cls) - typeIdx(b.cls);
    if (dc !== 0) return dc;
    const dn = strIdx(a.name) - strIdx(b.name);
    if (dn !== 0) return dn;
    return typeIdx(a.type) - typeIdx(b.type);
  });
  const fieldIdx = (f: DexFieldSpec) => fields.indexOf(f);

  // Sort method_ids by class_idx, name_idx, proto_idx
  const methods = [...allMethods].sort((a, b) => {
    const dc = typeIdx(a.cls) - typeIdx(b.cls);
    if (dc !== 0) return dc;
    const dn = strIdx(a.name) - strIdx(b.name);
    if (dn !== 0) return dn;
    return protoIdx(a.ret, a.params) - protoIdx(b.ret, b.params);
  });
  const methodIdx = (m: DexMethodSpec) => methods.indexOf(m);

  // Dalvik instruction emitters (16-bit code units)
  const op10x = (op: number) => [op & 0xff];
  const op11x = (op: number, aa: number) => [((aa & 0xff) << 8) | (op & 0xff)];
  const op11n = (op: number, a: number, lit4: number) => [
    ((lit4 & 0xf) << 12) | ((a & 0xf) << 8) | (op & 0xff),
  ];
  const op21s = (op: number, aa: number, lit16: number) => [
    ((aa & 0xff) << 8) | (op & 0xff),
    lit16 & 0xffff,
  ];
  const op31i = (op: number, aa: number, lit32: number) => [
    ((aa & 0xff) << 8) | (op & 0xff),
    lit32 & 0xffff,
    (lit32 >>> 16) & 0xffff,
  ];
  const op21c = (op: number, aa: number, idx: number) => [
    ((aa & 0xff) << 8) | (op & 0xff),
    idx & 0xffff,
  ];
  const op22c = (op: number, a: number, b: number, idx: number) => [
    ((b & 0xf) << 12) | ((a & 0xf) << 8) | (op & 0xff),
    idx & 0xffff,
  ];
  const op21t = (op: number, aa: number, branchOff: number) => [
    ((aa & 0xff) << 8) | (op & 0xff),
    branchOff & 0xffff,
  ];
  const op35c = (op: number, regs: number[], idx: number) => {
    const count = regs.length;
    const c = regs[0] ?? 0;
    const d = regs[1] ?? 0;
    const e = regs[2] ?? 0;
    const f = regs[3] ?? 0;
    const g = regs[4] ?? 0;
    return [
      ((count & 0xf) << 12) | ((g & 0xf) << 8) | (op & 0xff),
      idx & 0xffff,
      ((f & 0xf) << 12) | ((e & 0xf) << 8) | ((d & 0xf) << 4) | (c & 0xf),
    ];
  };

  // Opcodes
  const OP_RETURN_VOID = 0x0e;
  const OP_MOVE_RESULT = 0x0a;
  const OP_MOVE_RESULT_OBJECT = 0x0c;
  const OP_CONST_4 = 0x12;
  const OP_CONST_16 = 0x13;
  const OP_CONST = 0x14;
  const OP_NEW_INSTANCE = 0x22;
  const OP_IF_EQZ = 0x38;
  const OP_IGET_OBJECT = 0x54;
  const OP_IPUT_OBJECT = 0x5b;
  const OP_INVOKE_VIRTUAL = 0x6e;
  const OP_INVOKE_SUPER = 0x6f;
  const OP_INVOKE_DIRECT = 0x70;

  // Method 1: MainActivity.<init>()V  (p0 = v0)
  const initInsns = [
    ...op35c(OP_INVOKE_DIRECT, [0], methodIdx(mActivityInit)),
    ...op10x(OP_RETURN_VOID),
  ];

  // Method 2: MainActivity.onCreate(Bundle)V
  // registers = 5: v0, v1, v2 (locals), v3 = p0 (this), v4 = p1 (savedInstanceState)
  const onCreateInsns = [
    ...op35c(OP_INVOKE_SUPER, [3, 4], methodIdx(mActivityOnCreate)),
    ...op11n(OP_CONST_4, 0, 1), // v0 = 1 (Window.FEATURE_NO_TITLE)
    ...op35c(OP_INVOKE_VIRTUAL, [3, 0], methodIdx(mActivityReqWindowFeature)),
    ...op35c(OP_INVOKE_VIRTUAL, [3], methodIdx(mActivityGetWindow)),
    ...op11x(OP_MOVE_RESULT_OBJECT, 1), // v1 = window
    ...op21s(OP_CONST_16, 2, 1024), // FLAG_FULLSCREEN
    ...op35c(OP_INVOKE_VIRTUAL, [1, 2], methodIdx(mWindowAddFlags)),
    ...op35c(OP_INVOKE_VIRTUAL, [1], methodIdx(mWindowGetDecorView)),
    ...op11x(OP_MOVE_RESULT_OBJECT, 1), // v1 = decorView
    ...op21s(OP_CONST_16, 2, 5894), // SYSTEM_UI_FLAG_IMMERSIVE_STICKY | FULLSCREEN | HIDE_NAVIGATION | LAYOUT_*
    ...op35c(OP_INVOKE_VIRTUAL, [1, 2], methodIdx(mViewSetSysUi)),

    ...op21c(OP_NEW_INSTANCE, 1, typeIdx(WEBVIEW_DESC)),
    ...op35c(OP_INVOKE_DIRECT, [1, 3], methodIdx(mWebViewInit)),
    ...op22c(OP_IPUT_OBJECT, 1, 3, fieldIdx(fieldWebView)),

    ...op35c(OP_INVOKE_VIRTUAL, [1], methodIdx(mWebViewGetSettings)),
    ...op11x(OP_MOVE_RESULT_OBJECT, 2), // v2 = settings (v0 is already 1/true)
    ...op35c(OP_INVOKE_VIRTUAL, [2, 0], methodIdx(mSettingsJs)),
    ...op35c(OP_INVOKE_VIRTUAL, [2, 0], methodIdx(mSettingsDom)),
    ...op35c(OP_INVOKE_VIRTUAL, [2, 0], methodIdx(mSettingsDb)),
    ...op11n(OP_CONST_4, 0, 0), // v0 = 0 (false)
    ...op35c(OP_INVOKE_VIRTUAL, [2, 0], methodIdx(mSettingsMedia)),
    ...op11n(OP_CONST_4, 0, 1), // v0 = 1 (true)
    ...op35c(OP_INVOKE_VIRTUAL, [2, 0], methodIdx(mSettingsWide)),
    ...op35c(OP_INVOKE_VIRTUAL, [2, 0], methodIdx(mSettingsOverview)),

    ...op21c(OP_NEW_INSTANCE, 2, typeIdx(WEBVIEWCLIENT_DESC)),
    ...op35c(OP_INVOKE_DIRECT, [2], methodIdx(mWebViewClientInit)),
    ...op35c(OP_INVOKE_VIRTUAL, [1, 2], methodIdx(mWebViewSetClient)),

    ...op21c(OP_NEW_INSTANCE, 2, typeIdx(WEBCHROMECLIENT_DESC)),
    ...op35c(OP_INVOKE_DIRECT, [2], methodIdx(mWebChromeClientInit)),
    ...op35c(OP_INVOKE_VIRTUAL, [1, 2], methodIdx(mWebViewSetChromeClient)),

    ...op35c(OP_INVOKE_VIRTUAL, [3, 1], methodIdx(mActivitySetContentView)),
    ...op31i(OP_CONST, 0, RES_STRING_APP_URL),
    ...op35c(OP_INVOKE_VIRTUAL, [3, 0], methodIdx(mActivityGetString)),
    ...op11x(OP_MOVE_RESULT_OBJECT, 0), // v0 = appUrl
    ...op35c(OP_INVOKE_VIRTUAL, [1, 0], methodIdx(mWebViewLoadUrl)),
    ...op10x(OP_RETURN_VOID),
  ];

  // Method 3: MainActivity.onBackPressed()V
  // registers = 2: v0 = scratch, v1 = p0 (this)
  // Layout:
  //   0: iget-object v0, v1, webView (2)
  //   2: if-eqz v0, +8  -> target 10
  //   4: invoke-virtual {v0}, canGoBack()Z (3)
  //   7: move-result v0 (1)
  //   8: if-eqz v0, +6  -> target 14
  //  10: (wait let's count exact units!)
  // Let's trace units carefully:
  //   [0..1]   iget-object v0, v1, webView (2 units)
  //   [2..3]   if-eqz v0, +10 (target = 2 + 10 = 12)
  //   [4..6]   invoke-virtual {v0}, WebView.canGoBack()Z (3 units)
  //   [7]      move-result v0 (1 unit)
  //   [8..9]   if-eqz v0, +4 (target = 8 + 4 = 12)
  //   [10..11] iget-object v0, v1, webView (2 units) -> oops wait! canGoBack clobbered v0, so reload v0 OR call goBack before!
  //   Even cleaner: use 3 registers (v0=webView, v1=bool, v2=this)!
  //   [0..1]   iget-object v0, v2, webView (2 units)
  //   [2..3]   if-eqz v0, +10 (target = 2 + 10 = 12)
  //   [4..6]   invoke-virtual {v0}, WebView.canGoBack()Z (3 units)
  //   [7]      move-result v1 (1 unit)
  //   [8..9]   if-eqz v1, +4 (target = 8 + 4 = 12)
  //   [10..12] invoke-virtual {v0}, WebView.goBack()V (3 units) -> oops target shifts to 14!
  //   Let's recompute:
  //   [0..1]   iget-object v0, v2, webView (2)
  //   [2..3]   if-eqz v0, +12 (target = 2 + 12 = 14)
  //   [4..6]   invoke-virtual {v0}, WebView.canGoBack()Z (3)
  //   [7]      move-result v1 (1)
  //   [8..9]   if-eqz v1, +6 (target = 8 + 6 = 14)
  //   [10..12] invoke-virtual {v0}, WebView.goBack()V (3)
  //   [13]     return-void (1)
  //   [14..16] invoke-super {v2}, Activity.onBackPressed()V (3)
  //   [17]     return-void (1)
  const onBackInsns = [
    ...op22c(OP_IGET_OBJECT, 0, 2, fieldIdx(fieldWebView)), // 0..1
    ...op21t(OP_IF_EQZ, 0, 12), // 2..3 -> 14
    ...op35c(OP_INVOKE_VIRTUAL, [0], methodIdx(mWebViewCanGoBack)), // 4..6
    ...op11x(OP_MOVE_RESULT, 1), // 7
    ...op21t(OP_IF_EQZ, 1, 6), // 8..9 -> 14
    ...op35c(OP_INVOKE_VIRTUAL, [0], methodIdx(mWebViewGoBack)), // 10..12
    ...op10x(OP_RETURN_VOID), // 13
    ...op35c(OP_INVOKE_SUPER, [2], methodIdx(mActivityOnBackPressed)), // 14..16
    ...op10x(OP_RETURN_VOID), // 17
  ];

  // Direct methods sorted by method_idx: <init>
  // Virtual methods sorted by method_idx: onBackPressed, onCreate (sorted ascending!)
  const directMethods: DexCodeSpec[] = [
    {
      method: mMainInit,
      accessFlags: 0x10001, // PUBLIC | CONSTRUCTOR
      registers: 1,
      ins: 1,
      outs: 1,
      insns: initInsns,
    },
  ];
  const virtualMethods: DexCodeSpec[] = [
    {
      method: mMainOnCreate,
      accessFlags: 0x0004, // PROTECTED
      registers: 5,
      ins: 2,
      outs: 2,
      insns: onCreateInsns,
    },
    {
      method: mMainOnBackPressed,
      accessFlags: 0x0001, // PUBLIC
      registers: 3,
      ins: 1,
      outs: 1,
      insns: onBackInsns,
    },
  ].sort((a, b) => methodIdx(a.method) - methodIdx(b.method));

  // ---------- Calculate exact DEX file layout ----------
  const headerSize = 0x70; // 112 bytes
  const stringIdsOff = headerSize;
  const typeIdsOff = stringIdsOff + strings.length * 4;
  const protoIdsOff = typeIdsOff + types.length * 4;
  const fieldIdsOff = protoIdsOff + protos.length * 12;
  const methodIdsOff = fieldIdsOff + fields.length * 8;
  const classDefsOff = methodIdsOff + methods.length * 8;
  const dataStart = classDefsOff + 1 * 32; // 1 class_def

  const dataChunks: Buffer[] = [];
  let dataCursor = dataStart;

  const pushAligned4 = (buf: Buffer): number => {
    const pad = (4 - (dataCursor & 3)) & 3;
    if (pad > 0) {
      dataChunks.push(Buffer.alloc(pad));
      dataCursor += pad;
    }
    const off = dataCursor;
    dataChunks.push(buf);
    dataCursor += buf.length;
    return off;
  };

  const pushUnaligned = (buf: Buffer): number => {
    const off = dataCursor;
    dataChunks.push(buf);
    dataCursor += buf.length;
    return off;
  };

  // 1. TypeLists for protos with params (4-byte aligned)
  const protoParamOffs: number[] = [];
  let typeListCount = 0;
  let firstTypeListOff = 0;
  for (const p of protos) {
    if (p.paramIdxs.length === 0) {
      protoParamOffs.push(0);
    } else {
      typeListCount++;
      const tl = Buffer.concat([u32(p.paramIdxs.length), ...p.paramIdxs.map((ti) => u16(ti))]);
      const off = pushAligned4(tl);
      if (firstTypeListOff === 0) firstTypeListOff = off;
      protoParamOffs.push(off);
    }
  }

  // 2. CodeItems (4-byte aligned)
  const codeSpecs = [...directMethods, ...virtualMethods];
  const codeOffs = new Map<DexMethodSpec, number>();
  let firstCodeOff = 0;
  for (const cs of codeSpecs) {
    const insnsBytes = Buffer.concat(cs.insns.map((w) => u16(w)));
    const codeBuf = Buffer.concat([
      u16(cs.registers),
      u16(cs.ins),
      u16(cs.outs),
      u16(0), // tries_size
      u32(0), // debug_info_off
      u32(cs.insns.length),
      insnsBytes,
    ]);
    const off = pushAligned4(codeBuf);
    if (firstCodeOff === 0) firstCodeOff = off;
    codeOffs.set(cs.method, off);
  }

  // 3. StringDataItems (byte aligned)
  const stringDataOffs: number[] = [];
  for (const s of strings) {
    const utf8 = Buffer.from(s, 'utf8'); // pure ASCII in our descriptors/names
    const item = Buffer.concat([uleb128(s.length), utf8, Buffer.from([0])]);
    stringDataOffs.push(pushUnaligned(item));
  }

  // 4. ClassDataItem (byte aligned)
  const classDataParts: Buffer[] = [
    uleb128(0), // static_fields_size
    uleb128(1), // instance_fields_size
    uleb128(directMethods.length),
    uleb128(virtualMethods.length),
    // instance field
    uleb128(fieldIdx(fieldWebView)),
    uleb128(0x0002), // PRIVATE
  ];
  let prevMeth = 0;
  for (const dm of directMethods) {
    const idx = methodIdx(dm.method);
    classDataParts.push(uleb128(idx - prevMeth), uleb128(dm.accessFlags), uleb128(codeOffs.get(dm.method)!));
    prevMeth = idx;
  }
  prevMeth = 0;
  for (const vm of virtualMethods) {
    const idx = methodIdx(vm.method);
    classDataParts.push(uleb128(idx - prevMeth), uleb128(vm.accessFlags), uleb128(codeOffs.get(vm.method)!));
    prevMeth = idx;
  }
  const classDataOff = pushUnaligned(Buffer.concat(classDataParts));

  // 5. MapList (4-byte aligned)
  const mapEntries: Array<{ type: number; count: number; offset: number }> = [
    { type: 0x0000, count: 1, offset: 0 }, // TYPE_HEADER_ITEM
    { type: 0x0001, count: strings.length, offset: stringIdsOff }, // TYPE_STRING_ID_ITEM
    { type: 0x0002, count: types.length, offset: typeIdsOff }, // TYPE_TYPE_ID_ITEM
    { type: 0x0003, count: protos.length, offset: protoIdsOff }, // TYPE_PROTO_ID_ITEM
    { type: 0x0004, count: fields.length, offset: fieldIdsOff }, // TYPE_FIELD_ID_ITEM
    { type: 0x0005, count: methods.length, offset: methodIdsOff }, // TYPE_METHOD_ID_ITEM
    { type: 0x0006, count: 1, offset: classDefsOff }, // TYPE_CLASS_DEF_ITEM
    ...(typeListCount > 0 ? [{ type: 0x1001, count: typeListCount, offset: firstTypeListOff }] : []), // TYPE_TYPE_LIST
    { type: 0x2001, count: codeSpecs.length, offset: firstCodeOff }, // TYPE_CODE_ITEM
    { type: 0x2002, count: strings.length, offset: stringDataOffs[0] }, // TYPE_STRING_DATA_ITEM
    { type: 0x2000, count: 1, offset: classDataOff }, // TYPE_CLASS_DATA_ITEM
  ];

  // Add TYPE_MAP_LIST itself after computing aligned mapOff
  const mapPad = (4 - (dataCursor & 3)) & 3;
  if (mapPad > 0) {
    dataChunks.push(Buffer.alloc(mapPad));
    dataCursor += mapPad;
  }
  const mapOff = dataCursor;
  mapEntries.push({ type: 0x1000, count: 1, offset: mapOff });

  const mapBuf = Buffer.concat([
    u32(mapEntries.length),
    ...mapEntries.map((me) => Buffer.concat([u16(me.type), u16(0), u32(me.count), u32(me.offset)])),
  ]);
  dataChunks.push(mapBuf);
  dataCursor += mapBuf.length;

  const fileSize = dataCursor;
  const dataSize = fileSize - dataStart;

  // Assemble fixed sections
  const stringIdsBuf = Buffer.concat(stringDataOffs.map((off) => u32(off)));
  const typeIdsBuf = Buffer.concat(types.map((t) => u32(strIdx(t))));
  const protoIdsBuf = Buffer.concat(
    protos.map((p, i) => Buffer.concat([u32(p.shortyIdx), u32(p.retIdx), u32(protoParamOffs[i])])),
  );
  const fieldIdsBuf = Buffer.concat(
    fields.map((f) => Buffer.concat([u16(typeIdx(f.cls)), u16(typeIdx(f.type)), u32(strIdx(f.name))])),
  );
  const methodIdsBuf = Buffer.concat(
    methods.map((m) =>
      Buffer.concat([u16(typeIdx(m.cls)), u16(protoIdx(m.ret, m.params)), u32(strIdx(m.name))]),
    ),
  );
  const classDefsBuf = Buffer.concat([
    u32(typeIdx(CLASS_DESC)),
    u32(0x0001), // PUBLIC
    u32(typeIdx(ACTIVITY_DESC)),
    u32(0), // interfaces_off
    u32(0xffffffff), // NO_INDEX source_file_idx
    u32(0), // annotations_off
    u32(classDataOff),
    u32(0), // static_values_off
  ]);

  const headerPlaceholder = Buffer.concat([
    Buffer.from([0x64, 0x65, 0x78, 0x0a, 0x30, 0x33, 0x35, 0x00]), // dex\n035\0
    u32(0), // checksum placeholder
    Buffer.alloc(20), // SHA-1 placeholder
    u32(fileSize),
    u32(headerSize),
    u32(0x12345678), // ENDIAN_CONSTANT
    u32(0), // link_size
    u32(0), // link_off
    u32(mapOff),
    u32(strings.length),
    u32(stringIdsOff),
    u32(types.length),
    u32(typeIdsOff),
    u32(protos.length),
    u32(protoIdsOff),
    u32(fields.length),
    u32(fieldIdsOff),
    u32(methods.length),
    u32(methodIdsOff),
    u32(1), // class_defs_size
    u32(classDefsOff),
    u32(dataSize),
    u32(dataStart),
  ]);

  const dexBuf = Buffer.concat([
    headerPlaceholder,
    stringIdsBuf,
    typeIdsBuf,
    protoIdsBuf,
    fieldIdsBuf,
    methodIdsBuf,
    classDefsBuf,
    ...dataChunks,
  ]);

  // Compute SHA-1 signature over bytes [32..end] and Adler-32 checksum over bytes [12..end]
  const sha1 = crypto.createHash('sha1').update(dexBuf.subarray(32)).digest();
  sha1.copy(dexBuf, 12);
  const csum = adler32(dexBuf, 12);
  dexBuf.writeUInt32LE(csum, 8);

  return dexBuf;
}

// ---------- Cached X.509 Signing Identity + v1/v2 Signatures ----------

interface SigningMaterial {
  keyPem: string;
  certPem: string;
  certDer: Buffer;
  spkiDer: Buffer;
}

let cachedSigningMaterial: SigningMaterial | null = null;
let cachedMainDex: Buffer | null = null;
let cachedLauncherIcon: Buffer | null = null;

function getSigningMaterial(): SigningMaterial {
  if (cachedSigningMaterial) return cachedSigningMaterial;
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jupiter-apk-key-'));
  try {
    const keyPath = path.join(tmpDir, 'key.pem');
    const certPath = path.join(tmpDir, 'cert.pem');
    const certDerPath = path.join(tmpDir, 'cert.der');
    execFileSync(
      'openssl',
      [
        'req',
        '-x509',
        '-newkey',
        'rsa:2048',
        '-nodes',
        '-keyout',
        keyPath,
        '-out',
        certPath,
        '-days',
        '10000',
        '-subj',
        '/CN=Jupiter 2011 Incident/O=Jupiter 2011 Studio/C=US',
      ],
      { stdio: 'pipe' },
    );
    execFileSync('openssl', ['x509', '-in', certPath, '-outform', 'DER', '-out', certDerPath], {
      stdio: 'pipe',
    });
    const keyPem = fs.readFileSync(keyPath, 'utf8');
    const certPem = fs.readFileSync(certPath, 'utf8');
    const certDer = fs.readFileSync(certDerPath);
    const spkiDer = crypto.createPublicKey(certPem).export({ type: 'spki', format: 'der' }) as Buffer;
    cachedSigningMaterial = { keyPem, certPem, certDer, spkiDer };
    return cachedSigningMaterial;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function signPkcs7Detached(sfBytes: Buffer, mat: SigningMaterial): Buffer {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jupiter-apk-sig-'));
  try {
    const keyPath = path.join(tmpDir, 'key.pem');
    const certPath = path.join(tmpDir, 'cert.pem');
    fs.writeFileSync(keyPath, mat.keyPem, { mode: 0o600 });
    fs.writeFileSync(certPath, mat.certPem, { mode: 0o644 });
    return execFileSync(
      'openssl',
      [
        'smime',
        '-sign',
        '-signer',
        certPath,
        '-inkey',
        keyPath,
        '-binary',
        '-outform',
        'DER',
        '-noattr',
        '-md',
        'sha256',
      ],
      { input: sfBytes, stdio: ['pipe', 'pipe', 'pipe'] },
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function getAppLauncherPng(): Buffer {
  if (cachedLauncherIcon) return cachedLauncherIcon;
  const candidates = [
    path.resolve(__dirname, 'public', 'pwa-512x512.png'),
    path.resolve(__dirname, 'public', 'pwa-192x192.png'),
    path.resolve(__dirname, 'dist', 'pwa-512x512.png'),
    path.resolve(__dirname, 'dist', 'pwa-192x192.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      cachedLauncherIcon = fs.readFileSync(p);
      return cachedLauncherIcon;
    }
  }
  cachedLauncherIcon = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
    'base64',
  );
  return cachedLauncherIcon;
}

// ---------- ZIP + APK Signature Scheme v2 Assembly ----------

interface ApkEntrySpec {
  name: string;
  data: Buffer;
  store?: boolean;
  align4?: boolean;
}

function lp32(payload: Buffer): Buffer {
  return Buffer.concat([u32(payload.length), payload]);
}

function computeApkV2ChunkedSha256(sections: Buffer[]): Buffer {
  const CHUNK_SIZE = 1024 * 1024;
  const chunkDigests: Buffer[] = [];
  const prefix = Buffer.alloc(5);
  prefix[0] = 0xa5;

  for (const sec of sections) {
    if (sec.length === 0) {
      prefix.writeUInt32LE(0, 1);
      chunkDigests.push(crypto.createHash('sha256').update(prefix).digest());
      continue;
    }
    for (let off = 0; off < sec.length; off += CHUNK_SIZE) {
      const end = Math.min(sec.length, off + CHUNK_SIZE);
      const len = end - off;
      prefix.writeUInt32LE(len, 1);
      const h = crypto.createHash('sha256');
      h.update(prefix);
      h.update(sec.subarray(off, end));
      chunkDigests.push(h.digest());
    }
  }

  const topPrefix = Buffer.alloc(5);
  topPrefix[0] = 0x5a;
  topPrefix.writeUInt32LE(chunkDigests.length, 1);
  const finalHash = crypto.createHash('sha256');
  finalHash.update(topPrefix);
  for (const cd of chunkDigests) finalHash.update(cd);
  return finalHash.digest();
}

function buildApkSigningBlockV2(
  zipEntriesBuf: Buffer,
  centralDirBuf: Buffer,
  eocdOriginal: Buffer,
  mat: SigningMaterial,
): Buffer {
  // Per APK Signature Scheme v2: digest [ZIP entries, Central Directory, EOCD]
  const SIG_ALG_RSA_PKCS1_SHA256 = 0x0103;
  const APK_SIG_SCHEME_V2_BLOCK_ID = 0x7109871a;

  const contentDigest = computeApkV2ChunkedSha256([zipEntriesBuf, centralDirBuf, eocdOriginal]);

  const digestsSeq = lp32(lp32(Buffer.concat([u32(SIG_ALG_RSA_PKCS1_SHA256), lp32(contentDigest)])));
  const certsSeq = lp32(lp32(mat.certDer));
  const attrsSeq = lp32(Buffer.alloc(0));
  const signedData = Buffer.concat([digestsSeq, certsSeq, attrsSeq]);

  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signedData);
  const sigBytes = signer.sign(mat.keyPem);

  const signaturesSeq = lp32(lp32(Buffer.concat([u32(SIG_ALG_RSA_PKCS1_SHA256), lp32(sigBytes)])));
  const signerBlock = Buffer.concat([lp32(signedData), signaturesSeq, lp32(mat.spkiDer)]);
  const v2Value = lp32(lp32(signerBlock));

  // ID-value pair: uint64 pairLen, uint32 id, value
  const pairLen = BigInt(4 + v2Value.length);
  const idValuePair = Buffer.concat([u64(pairLen), u32(APK_SIG_SCHEME_V2_BLOCK_ID), v2Value]);

  // Block size = size of pairs + 8 (second size field) + 16 (magic)
  const blockSize = BigInt(idValuePair.length + 8 + 16);
  const magic = Buffer.from('APK Sig Block 42', 'ascii');

  return Buffer.concat([u64(blockSize), idValuePair, u64(blockSize), magic]);
}

function buildSignedApkZip(entries: ApkEntrySpec[], mat: SigningMaterial): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const raw = entry.data;
    const useStore = Boolean(entry.store || entry.align4);
    const payload = useStore ? raw : zlib.deflateRawSync(raw, { level: 6 });
    const method = useStore ? 0 : 8;
    const checksum = crc32(raw);

    let extraLen = 0;
    if (entry.align4) {
      const dataStart = offset + 30 + nameBuf.length;
      extraLen = (4 - (dataStart & 3)) & 3;
    }

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x5421, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(extraLen, 28);

    const extraPad = extraLen > 0 ? Buffer.alloc(extraLen) : Buffer.alloc(0);
    localParts.push(localHeader, nameBuf, extraPad, payload);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5421, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + extraLen + payload.length;
  }

  const zipEntriesBuf = Buffer.concat(localParts);
  const centralDirBuf = Buffer.concat(centralParts);

  const eocdOriginal = Buffer.alloc(22);
  eocdOriginal.writeUInt32LE(0x06054b50, 0);
  eocdOriginal.writeUInt16LE(0, 4);
  eocdOriginal.writeUInt16LE(0, 6);
  eocdOriginal.writeUInt16LE(entries.length, 8);
  eocdOriginal.writeUInt16LE(entries.length, 10);
  eocdOriginal.writeUInt32LE(centralDirBuf.length, 12);
  eocdOriginal.writeUInt32LE(offset, 16);
  eocdOriginal.writeUInt16LE(0, 20);

  const sigBlock = buildApkSigningBlockV2(zipEntriesBuf, centralDirBuf, eocdOriginal, mat);

  const eocdFinal = Buffer.from(eocdOriginal);
  eocdFinal.writeUInt32LE(offset + sigBlock.length, 16);

  return Buffer.concat([zipEntriesBuf, sigBlock, centralDirBuf, eocdFinal]);
}

// ---------- Public APK Builder ----------

export function buildAndroidApk(rawOrigin: string): Buffer {
  const appUrl = sanitizeAppOrigin(rawOrigin);
  const mat = getSigningMaterial();
  if (!cachedMainDex) {
    cachedMainDex = buildMainActivityDex();
  }

  const manifestBuf = buildAndroidManifestAxml();
  const resourcesBuf = buildResourcesArsc(appUrl);
  const iconPng = getAppLauncherPng();

  const coreEntries: ApkEntrySpec[] = [
    { name: 'AndroidManifest.xml', data: manifestBuf },
    { name: 'classes.dex', data: cachedMainDex },
    { name: 'resources.arsc', data: resourcesBuf, store: true, align4: true },
    { name: 'res/mipmap-xxxhdpi-v4/ic_launcher.png', data: iconPng, store: true, align4: true },
  ];

  // Build JAR v1 signature metadata (MANIFEST.MF, CERT.SF, CERT.RSA) alongside v2 block
  const manifestLines = ['Manifest-Version: 1.0', 'Created-By: Jupiter 2011 Build System', ''];
  const sfSectionLines: string[] = [];

  for (const e of coreEntries) {
    const b64 = crypto.createHash('sha256').update(e.data).digest('base64');
    const secBlock = `Name: ${e.name}\r\nSHA-256-Digest: ${b64}\r\n\r\n`;
    manifestLines.push(`Name: ${e.name}`, `SHA-256-Digest: ${b64}`, '');
    const secHash = crypto.createHash('sha256').update(secBlock, 'utf8').digest('base64');
    sfSectionLines.push(`Name: ${e.name}`, `SHA-256-Digest: ${secHash}`, '');
  }

  const manifestMfText = manifestLines.join('\r\n');
  const manifestDigestB64 = crypto.createHash('sha256').update(manifestMfText, 'utf8').digest('base64');

  const sfText = [
    'Signature-Version: 1.0',
    `SHA-256-Digest-Manifest: ${manifestDigestB64}`,
    'X-Android-APK-Signed: 2',
    'Created-By: Jupiter 2011 Build System',
    '',
    ...sfSectionLines,
  ].join('\r\n');

  const manifestMfBuf = Buffer.from(manifestMfText, 'utf8');
  const certSfBuf = Buffer.from(sfText, 'utf8');
  const certRsaBuf = signPkcs7Detached(certSfBuf, mat);

  const allEntries: ApkEntrySpec[] = [
    ...coreEntries,
    { name: 'META-INF/MANIFEST.MF', data: manifestMfBuf },
    { name: 'META-INF/CERT.SF', data: certSfBuf },
    { name: 'META-INF/CERT.RSA', data: certRsaBuf },
  ];

  return buildSignedApkZip(allEntries, mat);
}
