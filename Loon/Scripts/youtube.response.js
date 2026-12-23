// YouTube Enhance (精简版：仅保留去广告、后台播放、画中画)
// Build: 2026/7/19 16:16:39
(() => {
  // ===== TextEncoder / TextDecoder polyfill =====
  (function (g) {
    if (g.TextEncoder && g.TextDecoder) return;
    const fromCharCode = String.fromCharCode;
    const toStr = {}.toString;
    const Uint8 = g.Uint8Array;
    const Arr = Uint8 || Array;
    const Buf = Uint8 ? ArrayBuffer : Arr;
    const isView = Buf.isView || ((x) => x && "length" in x);
    const bufTag = toStr.call(Buf.prototype);
    const sabTag = toStr.call(g.SharedArrayBuffer);
    const objTag = toStr.call({});
    const tmp = new (Uint8 ? Uint16Array : Arr)(32);

    function TextDecoder() {}
    TextDecoder.prototype.decode = function (input) {
      if (!isView(input)) {
        const tag = toStr.call(input);
        if (tag !== bufTag && tag !== sabTag && tag !== objTag) {
          throw TypeError("Failed to execute 'decode' on 'TextDecoder': Invalid input type");
        }
        input = Uint8 ? new Arr(input) : input || [];
      }
      let out = "";
      let i = 0;
      const len = input.length | 0;
      const limit = len - 32 | 0;
      let pending = -1;
      let j = 0;
      while (i < len) {
        let chunk = i <= limit ? 32 : len - i | 0;
        for (; j < chunk; i = i + 1 | 0, j = j + 1 | 0) {
          let b = input[i] & 255;
          let s, b2, c, shift;
          switch (b >> 4) {
            case 15:
              b2 = input[i = i + 1 | 0] & 255;
              if (b2 >> 6 !== 2 || 247 < b) { i = i - 1 | 0; break; }
              c = ((b & 7) << 6) | (b2 & 63);
              shift = 5;
              b = 256;
            case 14:
              b2 = input[i = i + 1 | 0] & 255;
              c <<= 6;
              c |= ((b & 15) << 6) | (b2 & 63);
              shift = b2 >> 6 === 2 ? shift + 4 | 0 : 24;
              b = (b + 256) & 768;
            case 13:
            case 12:
              b2 = input[i = i + 1 | 0] & 255;
              c <<= 6;
              c |= ((b & 31) << 6) | (b2 & 63);
              shift = shift + 7 | 0;
              if (i < len && b2 >> 6 === 2 && c >> shift && 1114112 > c) {
                s = c;
                c = c - 65536 | 0;
                if (0 <= c) {
                  pending = (c >> 10) + 55296 | 0;
                  s = (c & 1023) + 56320 | 0;
                  if (31 > j) { tmp[j] = pending; j = j + 1 | 0; pending = -1; }
                  else { b2 = pending; pending = s; s = b2; }
                }
              } else {
                b >>= 8;
                i = i - b - 1 | 0;
                s = 65533;
              }
              c = shift = 0;
              chunk = i <= limit ? 32 : len - i | 0;
            default:
              tmp[j] = s;
              continue;
            case 11: case 10: case 9: case 8:
          }
          tmp[j] = 65533;
        }
        let seg = fromCharCode(
          tmp[0], tmp[1], tmp[2], tmp[3], tmp[4], tmp[5], tmp[6], tmp[7],
          tmp[8], tmp[9], tmp[10], tmp[11], tmp[12], tmp[13], tmp[14], tmp[15],
          tmp[16], tmp[17], tmp[18], tmp[19], tmp[20], tmp[21], tmp[22], tmp[23],
          tmp[24], tmp[25], tmp[26], tmp[27], tmp[28], tmp[29], tmp[30], tmp[31]
        );
        if (32 > j) seg = seg.slice(0, j - 32 | 0);
        if (i < len) { tmp[0] = pending; j = ~pending >>> 31; pending = -1; if (seg.length < out.length) continue; }
        else if (pending !== -1) seg += fromCharCode(pending);
        out += seg;
      }
      return out;
    };

    function TextEncoder() {}
    TextEncoder.prototype.encode = function (str) {
      str = str === void 0 ? "" : "" + str;
      const len = str.length | 0;
      let buf = new Arr((len << 1) + 8 | 0);
      let pos = 0;
      let expanded = !Uint8;
      for (let i = 0; i < len; i = i + 1 | 0, pos = pos + 1 | 0) {
        let code = str.charCodeAt(i) | 0;
        if (127 >= code) { buf[pos] = code; continue; }
        if (2047 >= code) { buf[pos] = 192 | (code >> 6); }
        else {
          block: {
            if (55296 <= code) {
              if (56319 >= code) {
                const low = str.charCodeAt(i = i + 1 | 0) | 0;
                if (56320 <= low && 57343 >= low) {
                  code = ((code << 10) + low - 56613888) | 0;
                  if (65535 < code) {
                    buf[pos] = 240 | (code >> 18);
                    buf[pos = pos + 1 | 0] = 128 | ((code >> 12) & 63);
                    buf[pos = pos + 1 | 0] = 128 | ((code >> 6) & 63);
                    buf[pos = pos + 1 | 0] = 128 | (code & 63);
                    continue;
                  }
                  break block;
                }
                code = 65533;
              } else if (57343 >= code) { code = 65533; }
            }
            if (!expanded && (i << 1) < pos && (i << 1) < (pos - 7 | 0)) {
              expanded = !0;
              const next = new Arr(3 * len);
              next.set(buf);
              buf = next;
            }
          }
          buf[pos] = 224 | (code >> 12);
          buf[pos = pos + 1 | 0] = 128 | ((code >> 6) & 63);
        }
        buf[pos = pos + 1 | 0] = 128 | (code & 63);
      }
      return Uint8 ? buf.subarray(0, pos) : buf.slice(0, pos);
    };

    g.TextDecoder = TextDecoder;
    g.TextEncoder = TextEncoder;
  })(typeof global === "undefined" ? globalThis : global);

  // ===== Minimal Protobuf Binary Runtime =====
  const WireType = { Varint: 0, Bit64: 1, LengthDelimited: 2, StartGroup: 3, EndGroup: 4, Bit32: 5 };
  const UnknownSym = Symbol.for("protobuf-ts/unknown");
  const isUnknownArr = (obj) => obj && Array.isArray(obj[UnknownSym]);
  const Unknown = {
    onRead(typeName, obj, no, wireType, data) {
      (isUnknownArr(obj) ? obj[UnknownSym] : (obj[UnknownSym] = [])).push({ no, wireType, data });
    },
    onWrite(typeName, obj, writer) {
      for (const f of Unknown.list(obj)) writer.tag(f.no, f.wireType).raw(f.data);
    },
    list(obj) {
      return isUnknownArr(obj) ? obj[UnknownSym] : [];
    },
  };

  class BinaryReader {
    constructor(buf) {
      this.buf = buf;
      this.len = buf.length;
      this.pos = 0;
      this.textDecoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
    }
    assertBounds() {
      if (this.pos > this.len) throw new RangeError("premature EOF");
    }
    uint32() {
      let b = this.buf[this.pos++];
      let r = b & 127;
      if (!(b & 128)) return this.assertBounds(), r;
      b = this.buf[this.pos++];
      r |= (b & 127) << 7;
      if (!(b & 128)) return this.assertBounds(), r;
      b = this.buf[this.pos++];
      r |= (b & 127) << 14;
      if (!(b & 128)) return this.assertBounds(), r;
      b = this.buf[this.pos++];
      r |= (b & 127) << 21;
      if (!(b & 128)) return this.assertBounds(), r;
      b = this.buf[this.pos++];
      r |= (b & 15) << 28;
      for (let i = 5; (b & 128) && i < 10; i++) b = this.buf[this.pos++];
      if (b & 128) throw new Error("invalid varint");
      return this.assertBounds(), r >>> 0;
    }
    int32() { return this.uint32() | 0; }
    bool() {
      let lo = 0, hi = 0;
      for (let i = 0; i < 28; i += 7) {
        const b = this.buf[this.pos++];
        lo |= (b & 127) << i;
        if (!(b & 128)) return this.assertBounds(), lo !== 0;
      }
      const b = this.buf[this.pos++];
      lo |= (b & 15) << 28;
      hi = (b & 112) >> 4;
      if (!(b & 128)) return this.assertBounds(), lo !== 0 || hi !== 0;
      for (let i = 3; i <= 31; i += 7) {
        const x = this.buf[this.pos++];
        hi |= (x & 127) << i;
        if (!(x & 128)) return this.assertBounds(), lo !== 0 || hi !== 0;
      }
      throw new Error("invalid varint");
    }
    bytes() {
      const len = this.uint32();
      const start = this.pos;
      this.pos += len;
      this.assertBounds();
      return this.buf.subarray(start, start + len);
    }
    string() { return this.textDecoder.decode(this.bytes()); }
    tag() {
      const t = this.uint32();
      const no = t >>> 3;
      const wireType = t & 7;
      if (no <= 0 || wireType < 0 || wireType > 5) {
        throw new Error(`illegal tag: field no ${no} wire type ${wireType}`);
      }
      return [no, wireType];
    }
    skip(wireType) {
      const start = this.pos;
      switch (wireType) {
        case WireType.Varint:
          while (this.buf[this.pos++] & 128);
          break;
        case WireType.Bit64:
          this.pos += 4;
        case WireType.Bit32:
          this.pos += 4;
          break;
        case WireType.LengthDelimited:
          this.pos += this.uint32();
          break;
        case WireType.StartGroup:
          for (; this.tag()[1] !== WireType.EndGroup;) this.skip(wireType);
          break;
        default:
          throw new Error(`cant skip wire type ${wireType}`);
      }
      this.assertBounds();
      return this.buf.subarray(start, this.pos);
    }
  }

  class BinaryWriter {
    constructor() {
      this.stack = [];
      this.textEncoder = new TextEncoder();
      this.chunks = [];
      this.buf = [];
    }
    finish() {
      this.chunks.push(new Uint8Array(this.buf));
      let total = 0;
      for (const c of this.chunks) total += c.length;
      const out = new Uint8Array(total);
      let off = 0;
      for (const c of this.chunks) { out.set(c, off); off += c.length; }
      this.chunks = [];
      this.buf = [];
      return out;
    }
    fork() {
      this.stack.push({ chunks: this.chunks, buf: this.buf });
      this.chunks = [];
      this.buf = [];
      return this;
    }
    join() {
      const bytes = this.finish();
      const prev = this.stack.pop();
      this.chunks = prev.chunks;
      this.buf = prev.buf;
      return this.uint32(bytes.byteLength).raw(bytes);
    }
    tag(no, wireType) { return this.uint32(((no << 3) | wireType) >>> 0); }
    raw(bytes) {
      if (this.buf.length) { this.chunks.push(new Uint8Array(this.buf)); this.buf = []; }
      this.chunks.push(bytes);
      return this;
    }
    uint32(v) {
      while (v > 127) { this.buf.push((v & 127) | 128); v >>>= 7; }
      this.buf.push(v);
      return this;
    }
    int32(v) {
      if (v >= 0) return this.uint32(v);
      for (let i = 0; i < 9; i++) { this.buf.push((v & 127) | 128); v >>= 7; }
      this.buf.push(1);
      return this;
    }
    bool(v) { this.buf.push(v ? 1 : 0); return this; }
    bytes(v) { return this.uint32(v.byteLength).raw(v); }
    string(v) {
      const encoded = this.textEncoder.encode(v);
      return this.uint32(encoded.byteLength).raw(encoded);
    }
  }

  class MessageType {
    constructor(typeName) {
      this.typeName = typeName;
    }
    fromBinary(bytes) {
      return this.internalBinaryRead(new BinaryReader(bytes), bytes.byteLength);
    }
    toBinary(msg) {
      return this.internalBinaryWrite(msg, new BinaryWriter()).finish();
    }
    _readUnknown(reader, msg, no, wireType) {
      Unknown.onRead(this.typeName, msg, no, wireType, reader.skip(wireType));
    }
    _writeUnknown(msg, writer) {
      Unknown.onWrite(this.typeName, msg, writer);
      return writer;
    }
  }

  // ===== Common Message =====
  const Label = new class extends MessageType {
    constructor() { super("youtube.component.Label"); }
    create(v) { return v ? { runs: v.runs ?? [] } : { runs: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.runs.push(Run.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.runs) Run.internalBinaryWrite(x, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const Run = new class extends MessageType {
    constructor() { super("youtube.component.Run"); }
    create(v) { return { text: v?.text ?? "" }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.text = r.string();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.text !== "") w.tag(1, WireType.LengthDelimited).string(m.text);
      return this._writeUnknown(m, w);
    }
  }();

  // ===== Browse / Next / Search Messages =====
  const Browse = new class extends MessageType {
    constructor() { super("youtube.response.browse.Browse"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 9) msg.content = BrowseContent.internalBinaryRead(r, r.uint32(), msg.content);
        else if (no === 10) msg.onResponseReceivedAction = BrowseContent.internalBinaryRead(r, r.uint32(), msg.onResponseReceivedAction);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.content) BrowseContent.internalBinaryWrite(m.content, w.tag(9, WireType.LengthDelimited).fork()).join();
      if (m.onResponseReceivedAction) BrowseContent.internalBinaryWrite(m.onResponseReceivedAction, w.tag(10, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const BrowseContent = new class extends MessageType {
    constructor() { super("youtube.response.browse.Content"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 58173949) msg.singleColumnResultsRenderer = SingleColumnResultsRenderer.internalBinaryRead(r, r.uint32(), msg.singleColumnResultsRenderer);
        else if (no === 153515154) msg.elementRenderer = ElementRenderer.internalBinaryRead(r, r.uint32(), msg.elementRenderer);
        else if (no === 49399797) msg.sectionListRenderer = SectionListRenderer.internalBinaryRead(r, r.uint32(), msg.sectionListRenderer);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.singleColumnResultsRenderer) SingleColumnResultsRenderer.internalBinaryWrite(m.singleColumnResultsRenderer, w.tag(58173949, WireType.LengthDelimited).fork()).join();
      if (m.elementRenderer) ElementRenderer.internalBinaryWrite(m.elementRenderer, w.tag(153515154, WireType.LengthDelimited).fork()).join();
      if (m.sectionListRenderer) SectionListRenderer.internalBinaryWrite(m.sectionListRenderer, w.tag(49399797, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SingleColumnResultsRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.SingleColumnResultsRenderer"); }
    create() { return { tabs: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.tabs.push(BrowseTabSupportedRenderer.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.tabs) BrowseTabSupportedRenderer.internalBinaryWrite(x, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const BrowseTabSupportedRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.BrowseTabSupportedRenderer"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 58174010) msg.tabRenderer = TabRenderer.internalBinaryRead(r, r.uint32(), msg.tabRenderer);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.tabRenderer) TabRenderer.internalBinaryWrite(m.tabRenderer, w.tag(58174010, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const TabRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.TabRenderer"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 4) msg.content = BrowseContent.internalBinaryRead(r, r.uint32(), msg.content);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.content) BrowseContent.internalBinaryWrite(m.content, w.tag(4, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SectionListRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.SectionListRenderer"); }
    create() { return { sectionListSupportedRenderers: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.sectionListSupportedRenderers.push(SectionListSupportedRenderer.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.sectionListSupportedRenderers) SectionListSupportedRenderer.internalBinaryWrite(x, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SectionListSupportedRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.SectionListSupportedRenderer"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 50195462) msg.itemSectionRenderer = ItemSectionRenderer.internalBinaryRead(r, r.uint32(), msg.itemSectionRenderer);
        else if (no === 51845067) msg.shelfRenderer = ShelfRenderer.internalBinaryRead(r, r.uint32(), msg.shelfRenderer);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.itemSectionRenderer) ItemSectionRenderer.internalBinaryWrite(m.itemSectionRenderer, w.tag(50195462, WireType.LengthDelimited).fork()).join();
      if (m.shelfRenderer) ShelfRenderer.internalBinaryWrite(m.shelfRenderer, w.tag(51845067, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const ItemSectionRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.ItemSectionRenderer"); }
    create() { return { richItemContents: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.richItemContents.push(RichItemContent.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.richItemContents) RichItemContent.internalBinaryWrite(x, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const RichItemContent = new class extends MessageType {
    constructor() { super("youtube.response.browse.RichItemContent"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 153515154) msg.videoWithContextRenderer = ElementRenderer.internalBinaryRead(r, r.uint32(), msg.videoWithContextRenderer);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.videoWithContextRenderer) ElementRenderer.internalBinaryWrite(m.videoWithContextRenderer, w.tag(153515154, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const ElementRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.ElementRenderer"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 172660663) msg.videoRendererContent = VideoRendererContent.internalBinaryRead(r, r.uint32(), msg.videoRendererContent);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.videoRendererContent) VideoRendererContent.internalBinaryWrite(m.videoRendererContent, w.tag(172660663, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const VideoRendererContent = new class extends MessageType {
    constructor() { super("youtube.response.browse.VideoRendererContent"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.videoInfo = VideoInfo.internalBinaryRead(r, r.uint32(), msg.videoInfo);
        else if (no === 2) msg.renderInfo = RenderInfo.internalBinaryRead(r, r.uint32(), msg.renderInfo);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.videoInfo) VideoInfo.internalBinaryWrite(m.videoInfo, w.tag(1, WireType.LengthDelimited).fork()).join();
      if (m.renderInfo) RenderInfo.internalBinaryWrite(m.renderInfo, w.tag(2, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const VideoInfo = new class extends MessageType {
    constructor() { super("youtube.response.browse.VideoInfo"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 168777401) msg.videoContext = VideoContext.internalBinaryRead(r, r.uint32(), msg.videoContext);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.videoContext) VideoContext.internalBinaryWrite(m.videoContext, w.tag(168777401, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const VideoContext = new class extends MessageType {
    constructor() { super("youtube.response.browse.VideoContext"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 5) msg.videoContent = VideoContent.internalBinaryRead(r, r.uint32(), msg.videoContent);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.videoContent) VideoContent.internalBinaryWrite(m.videoContent, w.tag(5, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const VideoContent = new class extends MessageType {
    constructor() { super("youtube.response.browse.VideoContent"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) { return this._writeUnknown(m, w); }
  }();

  const RenderInfo = new class extends MessageType {
    constructor() { super("youtube.response.browse.RenderInfo"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 183314536) msg.layoutRender = LayoutRender.internalBinaryRead(r, r.uint32(), msg.layoutRender);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.layoutRender) LayoutRender.internalBinaryWrite(m.layoutRender, w.tag(183314536, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const LayoutRender = new class extends MessageType {
    constructor() { super("youtube.response.browse.LayoutRender"); }
    create() { return { eml: "" }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.eml = r.string();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.eml !== "") w.tag(1, WireType.LengthDelimited).string(m.eml);
      return this._writeUnknown(m, w);
    }
  }();

  const ShelfRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.ShelfRenderer"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 5) msg.richSectionContent = RichSectionContent.internalBinaryRead(r, r.uint32(), msg.richSectionContent);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.richSectionContent) RichSectionContent.internalBinaryWrite(m.richSectionContent, w.tag(5, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const RichSectionContent = new class extends MessageType {
    constructor() { super("youtube.response.browse.RichSectionContent"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 51431404) msg.reelShelfRenderer = ReelShelfRenderer.internalBinaryRead(r, r.uint32(), msg.reelShelfRenderer);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.reelShelfRenderer) ReelShelfRenderer.internalBinaryWrite(m.reelShelfRenderer, w.tag(51431404, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const ReelShelfRenderer = new class extends MessageType {
    constructor() { super("youtube.response.browse.ReelShelfRenderer"); }
    create() { return { richItemContents: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.richItemContents.push(RichItemContent.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.richItemContents) RichItemContent.internalBinaryWrite(x, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const Next = new class extends MessageType {
    constructor() { super("youtube.response.next.Next"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 7) msg.content = NextContent.internalBinaryRead(r, r.uint32(), msg.content);
        else if (no === 8) msg.onResponseReceivedAction = BrowseContent.internalBinaryRead(r, r.uint32(), msg.onResponseReceivedAction);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.content) NextContent.internalBinaryWrite(m.content, w.tag(7, WireType.LengthDelimited).fork()).join();
      if (m.onResponseReceivedAction) BrowseContent.internalBinaryWrite(m.onResponseReceivedAction, w.tag(8, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const NextContent = new class extends MessageType {
    constructor() { super("youtube.response.next.Content"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 51779735) msg.nextResult = NextResult.internalBinaryRead(r, r.uint32(), msg.nextResult);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.nextResult) NextResult.internalBinaryWrite(m.nextResult, w.tag(51779735, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const NextResult = new class extends MessageType {
    constructor() { super("youtube.response.next.NextResult"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.content = BrowseContent.internalBinaryRead(r, r.uint32(), msg.content);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.content) BrowseContent.internalBinaryWrite(m.content, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const Search = new class extends MessageType {
    constructor() { super("youtube.response.search.Search"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 4) msg.content = BrowseContent.internalBinaryRead(r, r.uint32(), msg.content);
        else if (no === 7) msg.onResponseReceivedCommand = OnResponseReceivedCommand.internalBinaryRead(r, r.uint32(), msg.onResponseReceivedCommand);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.content) BrowseContent.internalBinaryWrite(m.content, w.tag(4, WireType.LengthDelimited).fork()).join();
      if (m.onResponseReceivedCommand) OnResponseReceivedCommand.internalBinaryWrite(m.onResponseReceivedCommand, w.tag(7, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const OnResponseReceivedCommand = new class extends MessageType {
    constructor() { super("youtube.response.search.OnResponseReceivedCommand"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 50195462) msg.itemSectionRenderer = ItemSectionRenderer.internalBinaryRead(r, r.uint32(), msg.itemSectionRenderer);
        else if (no === 49399797) msg.appendContinuationItemsAction = SectionListRenderer.internalBinaryRead(r, r.uint32(), msg.appendContinuationItemsAction);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.itemSectionRenderer) ItemSectionRenderer.internalBinaryWrite(m.itemSectionRenderer, w.tag(50195462, WireType.LengthDelimited).fork()).join();
      if (m.appendContinuationItemsAction) SectionListRenderer.internalBinaryWrite(m.appendContinuationItemsAction, w.tag(49399797, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  // ===== Shorts Messages =====
  const Shorts = new class extends MessageType {
    constructor() { super("youtube.response.shorts.Shorts"); }
    create() { return { entries: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 2) msg.entries.push(ShortsEntry.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.entries) ShortsEntry.internalBinaryWrite(x, w.tag(2, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const ShortsEntry = new class extends MessageType {
    constructor() { super("youtube.response.shorts.Entry"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.command = ShortsCommand.internalBinaryRead(r, r.uint32(), msg.command);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.command) ShortsCommand.internalBinaryWrite(m.command, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const ShortsCommand = new class extends MessageType {
    constructor() { super("youtube.response.shorts.Command"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 139608561) msg.reelWatchEndpoint = ReelWatchEndpoint.internalBinaryRead(r, r.uint32(), msg.reelWatchEndpoint);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.reelWatchEndpoint) ReelWatchEndpoint.internalBinaryWrite(m.reelWatchEndpoint, w.tag(139608561, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const ReelWatchEndpoint = new class extends MessageType {
    constructor() { super("youtube.response.shorts.ReelWatchEndpoint"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 16) msg.adClientParams = AdClientParams.internalBinaryRead(r, r.uint32(), msg.adClientParams);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.adClientParams) AdClientParams.internalBinaryWrite(m.adClientParams, w.tag(16, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const AdClientParams = new class extends MessageType {
    constructor() { super("youtube.response.shorts.AdClientParams"); }
    create() { return { isAd: false }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.isAd = r.bool();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.isAd !== false) w.tag(1, WireType.Varint).bool(m.isAd);
      return this._writeUnknown(m, w);
    }
  }();

  // ===== Player Messages =====
  const Player = new class extends MessageType {
    constructor() { super("youtube.response.player.Player"); }
    create() { return { adPlacements: [], adSlots: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 2) msg.playabilityStatus = PlayabilityStatus.internalBinaryRead(r, r.uint32(), msg.playabilityStatus);
        else if (no === 7) msg.adPlacements.push(AdPlacement.internalBinaryRead(r, r.uint32()));
        else if (no === 9) msg.playbackTracking = PlaybackTracking.internalBinaryRead(r, r.uint32(), msg.playbackTracking);
        else if (no === 68) msg.adSlots.push(AdSlot.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.playabilityStatus) PlayabilityStatus.internalBinaryWrite(m.playabilityStatus, w.tag(2, WireType.LengthDelimited).fork()).join();
      for (const x of m.adPlacements) AdPlacement.internalBinaryWrite(x, w.tag(7, WireType.LengthDelimited).fork()).join();
      if (m.playbackTracking) PlaybackTracking.internalBinaryWrite(m.playbackTracking, w.tag(9, WireType.LengthDelimited).fork()).join();
      for (const x of m.adSlots) AdSlot.internalBinaryWrite(x, w.tag(68, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const AdPlacement = new class extends MessageType {
    constructor() { super("youtube.response.player.AdPlacement"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) { return this._writeUnknown(m, w); }
  }();

  const AdSlot = new class extends MessageType {
    constructor() { super("youtube.response.player.AdSlot"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) { return this._writeUnknown(m, w); }
  }();

  const PlayabilityStatus = new class extends MessageType {
    constructor() { super("youtube.response.player.PlayabilityStatus"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 11) msg.backgroundPlayerRender = BackgroundSupportedRenderer.internalBinaryRead(r, r.uint32(), msg.backgroundPlayerRender);
        else if (no === 21) msg.pictureInPictureRender = PictureInPictureSupportedRenderer.internalBinaryRead(r, r.uint32(), msg.pictureInPictureRender);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.backgroundPlayerRender) BackgroundSupportedRenderer.internalBinaryWrite(m.backgroundPlayerRender, w.tag(11, WireType.LengthDelimited).fork()).join();
      if (m.pictureInPictureRender) PictureInPictureSupportedRenderer.internalBinaryWrite(m.pictureInPictureRender, w.tag(21, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const PictureInPictureSupportedRenderer = new class extends MessageType {
    constructor() { super("youtube.response.player.PictureInPictureSupportedRenderer"); }
    create(v) { return v ? { pictureInPictureAbility: v.pictureInPictureAbility } : {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 151635310) msg.pictureInPictureAbility = PictureInPictureAbility.internalBinaryRead(r, r.uint32(), msg.pictureInPictureAbility);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.pictureInPictureAbility) PictureInPictureAbility.internalBinaryWrite(m.pictureInPictureAbility, w.tag(151635310, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const BackgroundSupportedRenderer = new class extends MessageType {
    constructor() { super("youtube.response.player.BackgroundSupportedRenderer"); }
    create(v) { return v ? { backgroundAbility: v.backgroundAbility } : {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 64657230) msg.backgroundAbility = BackgroundAbility.internalBinaryRead(r, r.uint32(), msg.backgroundAbility);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.backgroundAbility) BackgroundAbility.internalBinaryWrite(m.backgroundAbility, w.tag(64657230, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const PictureInPictureAbility = new class extends MessageType {
    constructor() { super("youtube.response.player.PictureInPictureAbility"); }
    create() { return { active: false, f4: 0, f6: 0, f8: 0 }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.active = r.bool();
        else if (no === 4) msg.f4 = r.int32();
        else if (no === 6) msg.f6 = r.int32();
        else if (no === 8) msg.f8 = r.int32();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.active !== false) w.tag(1, WireType.Varint).bool(m.active);
      if (m.f4 !== 0) w.tag(4, WireType.Varint).int32(m.f4);
      if (m.f6 !== 0) w.tag(6, WireType.Varint).int32(m.f6);
      if (m.f8 !== 0) w.tag(8, WireType.Varint).int32(m.f8);
      return this._writeUnknown(m, w);
    }
  }();

  const BackgroundAbility = new class extends MessageType {
    constructor() { super("youtube.response.player.BackgroundAbility"); }
    create() { return { active: false }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.active = r.bool();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.active !== false) w.tag(1, WireType.Varint).bool(m.active);
      return this._writeUnknown(m, w);
    }
  }();

  const PlaybackTracking = new class extends MessageType {
    constructor() { super("youtube.response.player.PlaybackTracking"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 18) msg.pageadViewthroughconversion = Tracking.internalBinaryRead(r, r.uint32(), msg.pageadViewthroughconversion);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.pageadViewthroughconversion) Tracking.internalBinaryWrite(m.pageadViewthroughconversion, w.tag(18, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const Tracking = new class extends MessageType {
    constructor() { super("youtube.response.player.Tracking"); }
    create() { return { baseUrl: "" }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.baseUrl = r.string();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.baseUrl !== "") w.tag(1, WireType.LengthDelimited).string(m.baseUrl);
      return this._writeUnknown(m, w);
    }
  }();

  // ===== Setting Messages =====
  const Setting = new class extends MessageType {
    constructor() { super("youtube.response.setting.Setting"); }
    create() { return { settingItems: [], collectionItems: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 6) msg.settingItems.push(SettingItem.internalBinaryRead(r, r.uint32()));
        else if (no === 7) msg.collectionItems.push(SettingItem.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.settingItems) SettingItem.internalBinaryWrite(x, w.tag(6, WireType.LengthDelimited).fork()).join();
      for (const x of m.collectionItems) SettingItem.internalBinaryWrite(x, w.tag(7, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SettingItem = new class extends MessageType {
    constructor() { super("youtube.response.setting.SettingItem"); }
    create(v) {
      return v ? {
        backgroundPlayBackSettingRenderer: v.backgroundPlayBackSettingRenderer,
        settingCategoryCollectionRenderer: v.settingCategoryCollectionRenderer,
      } : {};
    }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 88478200) msg.backgroundPlayBackSettingRenderer = BackgroundPlayBackSettingRenderer.internalBinaryRead(r, r.uint32(), msg.backgroundPlayBackSettingRenderer);
        else if (no === 66930374) msg.settingCategoryCollectionRenderer = SettingCategoryCollectionRenderer.internalBinaryRead(r, r.uint32(), msg.settingCategoryCollectionRenderer);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.backgroundPlayBackSettingRenderer) BackgroundPlayBackSettingRenderer.internalBinaryWrite(m.backgroundPlayBackSettingRenderer, w.tag(88478200, WireType.LengthDelimited).fork()).join();
      if (m.settingCategoryCollectionRenderer) SettingCategoryCollectionRenderer.internalBinaryWrite(m.settingCategoryCollectionRenderer, w.tag(66930374, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const BackgroundPlayBackSettingRenderer = new class extends MessageType {
    constructor() { super("youtube.response.setting.BackgroundPlayBackSettingRenderer"); }
    create() {
      return { backgroundPlayback: false, download: false, trackingParams: new Uint8Array(0), downloadQualitySelection: false, smartDownload: false };
    }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.name = Label.internalBinaryRead(r, r.uint32(), msg.name);
        else if (no === 2) msg.backgroundPlayback = r.bool();
        else if (no === 3) msg.download = r.bool();
        else if (no === 5) msg.trackingParams = r.bytes();
        else if (no === 9) msg.downloadQualitySelection = r.bool();
        else if (no === 10) msg.smartDownload = r.bool();
        else if (no === 14) msg.icon = Icon.internalBinaryRead(r, r.uint32(), msg.icon);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.name) Label.internalBinaryWrite(m.name, w.tag(1, WireType.LengthDelimited).fork()).join();
      if (m.backgroundPlayback) w.tag(2, WireType.Varint).bool(m.backgroundPlayback);
      if (m.download) w.tag(3, WireType.Varint).bool(m.download);
      if (m.trackingParams && m.trackingParams.length) w.tag(5, WireType.LengthDelimited).bytes(m.trackingParams);
      if (m.downloadQualitySelection) w.tag(9, WireType.Varint).bool(m.downloadQualitySelection);
      if (m.smartDownload) w.tag(10, WireType.Varint).bool(m.smartDownload);
      if (m.icon) Icon.internalBinaryWrite(m.icon, w.tag(14, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SettingCategoryCollectionRenderer = new class extends MessageType {
    constructor() { super("youtube.response.setting.SettingCategoryCollectionRenderer"); }
    create() { return { subSettings: [], categoryId: 0 }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 2) msg.name = Label.internalBinaryRead(r, r.uint32(), msg.name);
        else if (no === 3) msg.subSettings.push(SubSetting.internalBinaryRead(r, r.uint32()));
        else if (no === 4) msg.categoryId = r.int32();
        else if (no === 5) msg.icon = Icon.internalBinaryRead(r, r.uint32(), msg.icon);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.name) Label.internalBinaryWrite(m.name, w.tag(2, WireType.LengthDelimited).fork()).join();
      for (const x of m.subSettings) SubSetting.internalBinaryWrite(x, w.tag(3, WireType.LengthDelimited).fork()).join();
      if (m.categoryId !== 0) w.tag(4, WireType.Varint).int32(m.categoryId);
      if (m.icon) Icon.internalBinaryWrite(m.icon, w.tag(5, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const Icon = new class extends MessageType {
    constructor() { super("youtube.response.setting.Icon"); }
    create() { return { iconType: 0 }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.iconType = r.int32();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.iconType !== 0) w.tag(1, WireType.Varint).int32(m.iconType);
      return this._writeUnknown(m, w);
    }
  }();

  const SubSetting = new class extends MessageType {
    constructor() { super("youtube.response.setting.SubSetting"); }
    create(v) { return v ? { settingBooleanRenderer: v.settingBooleanRenderer } : {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 61331416) msg.settingBooleanRenderer = SettingBooleanRenderer.internalBinaryRead(r, r.uint32(), msg.settingBooleanRenderer);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.settingBooleanRenderer) SettingBooleanRenderer.internalBinaryWrite(m.settingBooleanRenderer, w.tag(61331416, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SettingBooleanRenderer = new class extends MessageType {
    constructor() { super("youtube.response.setting.SettingBooleanRenderer"); }
    create() { return { itemId: 0 }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 2) msg.title = Label.internalBinaryRead(r, r.uint32(), msg.title);
        else if (no === 3) msg.description = Label.internalBinaryRead(r, r.uint32(), msg.description);
        else if (no === 5) msg.enableServiceEndpoint = ServiceEndpoint.internalBinaryRead(r, r.uint32(), msg.enableServiceEndpoint);
        else if (no === 6) msg.disableServiceEndpoint = ServiceEndpoint.internalBinaryRead(r, r.uint32(), msg.disableServiceEndpoint);
        else if (no === 15) msg.itemId = r.int32();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.title) Label.internalBinaryWrite(m.title, w.tag(2, WireType.LengthDelimited).fork()).join();
      if (m.description) Label.internalBinaryWrite(m.description, w.tag(3, WireType.LengthDelimited).fork()).join();
      if (m.enableServiceEndpoint) ServiceEndpoint.internalBinaryWrite(m.enableServiceEndpoint, w.tag(5, WireType.LengthDelimited).fork()).join();
      if (m.disableServiceEndpoint) ServiceEndpoint.internalBinaryWrite(m.disableServiceEndpoint, w.tag(6, WireType.LengthDelimited).fork()).join();
      if (m.itemId !== 0) w.tag(15, WireType.Varint).int32(m.itemId);
      return this._writeUnknown(m, w);
    }
  }();

  const ServiceEndpoint = new class extends MessageType {
    constructor() { super("youtube.response.setting.ServiceEndpoint"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 81212182) msg.setClientSettingEndpoint = SetClientSettingEndpoint.internalBinaryRead(r, r.uint32(), msg.setClientSettingEndpoint);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.setClientSettingEndpoint) SetClientSettingEndpoint.internalBinaryWrite(m.setClientSettingEndpoint, w.tag(81212182, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SetClientSettingEndpoint = new class extends MessageType {
    constructor() { super("youtube.response.setting.SetClientSettingEndpoint"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.settingData = SettingData.internalBinaryRead(r, r.uint32(), msg.settingData);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.settingData) SettingData.internalBinaryWrite(m.settingData, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const SettingData = new class extends MessageType {
    constructor() { super("youtube.response.setting.SettingData"); }
    create() { return { boolValue: false }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.clientSettingEnum = ClientSettingEnum.internalBinaryRead(r, r.uint32(), msg.clientSettingEnum);
        else if (no === 3) msg.boolValue = r.bool();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.clientSettingEnum) ClientSettingEnum.internalBinaryWrite(m.clientSettingEnum, w.tag(1, WireType.LengthDelimited).fork()).join();
      if (m.boolValue !== false) w.tag(3, WireType.Varint).bool(m.boolValue);
      return this._writeUnknown(m, w);
    }
  }();

  const ClientSettingEnum = new class extends MessageType {
    constructor() { super("youtube.response.setting.ClientSettingEnum"); }
    create() { return { item: 0 }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.item = r.int32();
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.item !== 0) w.tag(1, WireType.Varint).int32(m.item);
      return this._writeUnknown(m, w);
    }
  }();

  // ===== Watch Messages =====
  const Watch = new class extends MessageType {
    constructor() { super("youtube.response.watch.Watch"); }
    create() { return { contents: [] }; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 1) msg.contents.push(WatchContent.internalBinaryRead(r, r.uint32()));
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      for (const x of m.contents) WatchContent.internalBinaryWrite(x, w.tag(1, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  const WatchContent = new class extends MessageType {
    constructor() { super("youtube.response.watch.Content"); }
    create() { return {}; }
    internalBinaryRead(r, len, msg = this.create()) {
      const end = r.pos + len;
      while (r.pos < end) {
        const [no, wt] = r.tag();
        if (no === 2) msg.player = Player.internalBinaryRead(r, r.uint32(), msg.player);
        else if (no === 3) msg.next = Next.internalBinaryRead(r, r.uint32(), msg.next);
        else this._readUnknown(r, msg, no, wt);
      }
      return msg;
    }
    internalBinaryWrite(m, w) {
      if (m.player) Player.internalBinaryWrite(m.player, w.tag(2, WireType.LengthDelimited).fork()).join();
      if (m.next) Next.internalBinaryWrite(m.next, w.tag(3, WireType.LengthDelimited).fork()).join();
      return this._writeUnknown(m, w);
    }
  }();

  // ===== Core Handlers: Ad-block, Background Play, PiP =====
  function findByKey(root, key, visitor) {
    const stack = root != null && typeof root === "object" ? [root] : [];
    while (stack.length) {
      const cur = stack.pop();
      for (const k of Object.keys(cur)) {
        if (k === key && visitor(cur)) return;
        if (cur[k] != null && typeof cur[k] === "object") stack.push(cur[k]);
      }
    }
  }

  function removePlayerAds(player) {
    if (player.adPlacements?.length) player.adPlacements.length = 0;
    if (player.adSlots?.length) player.adSlots.length = 0;
    delete player?.playbackTracking?.pageadViewthroughconversion;
  }

  function enablePipAndBackground(player) {
    const status = player.playabilityStatus;
    if (!status) return;
    status.pictureInPictureRender = PictureInPictureSupportedRenderer.create({
      pictureInPictureAbility: { active: true, f4: 0, f6: 0, f8: 1 },
    });
    status.backgroundPlayerRender = BackgroundSupportedRenderer.create({
      backgroundAbility: { active: true },
    });
  }

  function patchPlayer(player) {
    removePlayerAds(player);
    enablePipAndBackground(player);
  }

  // Sunday/Boyer-Moore-Horspool scan for ASCII "pagead"
  const PAGEAD = [112, 97, 103, 101, 97, 100];
  const PAGEAD_SHIFT = new Int32Array(256).fill(PAGEAD.length + 1);
  for (let i = 0; i < PAGEAD.length; i++) PAGEAD_SHIFT[PAGEAD[i]] = PAGEAD.length - i;

  function hasPageadBytes(bytes) {
    if (bytes.length < 1000) return false;
    const len = bytes.length;
    const pLen = PAGEAD.length;
    for (let i = 0; i <= len - pLen; ) {
      if (
        bytes[i] === 112 && bytes[i + 1] === 97 && bytes[i + 2] === 103 &&
        bytes[i + 3] === 101 && bytes[i + 4] === 97 && bytes[i + 5] === 100
      ) return true;
      i += PAGEAD_SHIFT[bytes[i + pLen]] || pLen + 1;
    }
    return false;
  }

  function isAdItem(item, cache) {
    const unknown = Unknown.list(item)[0];
    if (unknown) {
      const no = unknown.no;
      if (cache.whiteNo.includes(no)) return false;
      if (cache.blackNo.includes(no)) return true;
      const isAd = hasPageadBytes(unknown.data);
      (isAd ? cache.blackNo : cache.whiteNo).push(no);
      cache.dirty = true;
      return isAd;
    }
    let matched = false;
    findByKey(item, "renderInfo", (node) => {
      const eml = node.renderInfo?.layoutRender?.eml?.split("|")?.[0] ?? "";
      if (cache.whiteEml.includes(eml)) matched = false;
      else if (cache.blackEml.includes(eml)) matched = true;
      else {
        const videoContent = node?.videoInfo?.videoContext?.videoContent;
        if (videoContent) {
          matched = Unknown.list(videoContent).some((f) => hasPageadBytes(f.data));
          (matched ? cache.blackEml : cache.whiteEml).push(eml);
          cache.dirty = true;
        }
      }
      return true;
    });
    return matched;
  }

  function filterFeedAds(msg, cache) {
    let changed = false;
    findByKey(msg, "richItemContents", (node) => {
      const list = node.richItemContents;
      if (!Array.isArray(list)) return false;
      for (let i = list.length - 1; i >= 0; i--) {
        if (isAdItem(list[i], cache)) {
          list.splice(i, 1);
          changed = true;
        }
      }
    });
    return changed;
  }

  function handleFeed(msg, cache) {
    return { bodyChanged: filterFeedAds(msg, cache), stateChanged: cache.dirty };
  }

  function handlePlayer(msg) {
    patchPlayer(msg);
    return { bodyChanged: true, stateChanged: false };
  }

  function handleShorts(msg) {
    let changed = false;
    for (let i = (msg.entries?.length ?? 0) - 1; i >= 0; i--) {
      if (msg.entries[i].command?.reelWatchEndpoint?.adClientParams?.isAd) {
        msg.entries.splice(i, 1);
        changed = true;
      }
    }
    return { bodyChanged: changed, stateChanged: false };
  }

  function handleSetting(msg) {
    findByKey(msg.settingItems, "categoryId", (node) => {
      if (node.categoryId === 10135) {
        node.subSettings.push(SubSetting.create({
          settingBooleanRenderer: {
            itemId: 0,
            enableServiceEndpoint: {
              setClientSettingEndpoint: {
                settingData: { clientSettingEnum: { item: 151 }, boolValue: true },
              },
            },
            disableServiceEndpoint: {
              setClientSettingEndpoint: {
                settingData: { clientSettingEnum: { item: 151 }, boolValue: false },
              },
            },
          },
        }));
      }
    });
    msg.settingItems.push(SettingItem.create({
      backgroundPlayBackSettingRenderer: {
        backgroundPlayback: true,
        download: false,
        downloadQualitySelection: false,
        smartDownload: false,
        icon: { iconType: 1093 },
      },
    }));
    return { bodyChanged: true, stateChanged: false };
  }

  function handleWatch(msg, cache) {
    for (const c of msg.contents) {
      if (c.player) patchPlayer(c.player);
      if (c.next) filterFeedAds(c.next, cache);
    }
    return { bodyChanged: msg.contents.length > 0, stateChanged: cache.dirty };
  }

  const ROUTES = [
    { path: "browse", msgType: Browse, handler: handleFeed },
    { path: "next", msgType: Next, handler: handleFeed },
    { path: "player", msgType: Player, handler: handlePlayer },
    { path: "search", msgType: Search, handler: handleFeed },
    { path: "reel_watch_sequence", msgType: Shorts, handler: handleShorts },
    { path: "get_setting", msgType: Setting, handler: handleSetting },
    { path: "get_watch", msgType: Watch, handler: handleWatch },
  ];

  // ===== Client Adapter (Surge / Loon / Quantumult X) =====
  const isQuanX = typeof $task !== "undefined";
  const CACHE_KEY = "YouTubeAdvertiseInfo";
  const CACHE_VERSION = "1.0";

  function readStorage(key) {
    const raw = isQuanX ? $prefs.valueForKey(key) : $persistentStore.read(key);
    return raw ? JSON.parse(raw) : null;
  }

  function writeStorage(key, val) {
    const str = JSON.stringify(val);
    if (isQuanX) $prefs.setValueForKey(str, key);
    else $persistentStore.write(str, key);
  }

  function getBodyBytes() {
    const raw = isQuanX ? $response.bodyBytes : $response.body;
    if (raw instanceof Uint8Array) return raw;
    if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
    return null;
  }

  function finishWithBody(bytes) {
    if (isQuanX) {
      $done({ bodyBytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteLength + bytes.byteOffset) });
    } else {
      $done({ body: bytes });
    }
  }

  function loadAdCache() {
    const cached = readStorage(CACHE_KEY);
    if (cached?.version !== CACHE_VERSION) {
      return {
        whiteNo: [],
        blackNo: [],
        whiteEml: [],
        blackEml: ["inline_injection_entrypoint_layout.eml"],
        dirty: false,
      };
    }
    return {
      whiteNo: cached.whiteNo,
      blackNo: cached.blackNo,
      whiteEml: cached.whiteEml,
      blackEml: cached.blackEml,
      dirty: false,
    };
  }

  function saveAdCache(cache) {
    if (!cache.dirty) return;
    writeStorage(CACHE_KEY, {
      version: CACHE_VERSION,
      whiteNo: cache.whiteNo,
      blackNo: cache.blackNo,
      whiteEml: cache.whiteEml,
      blackEml: cache.blackEml,
    });
  }

  try {
    const url = $request.url;
    const route = ROUTES.find((r) => url.includes(r.path));
    if (!route) { $done({}); return; }
    const bodyBytes = getBodyBytes();
    if (!bodyBytes) { $done({}); return; }

    const cache = loadAdCache();
    const msg = route.msgType.fromBinary(bodyBytes);
    const { bodyChanged, stateChanged } = route.handler(msg, cache);
    if (stateChanged) saveAdCache(cache);
    if (bodyChanged) finishWithBody(route.msgType.toBinary(msg));
    else $done({});
  } catch (err) {
    console.log(String(err));
    $done({});
  }
})();
