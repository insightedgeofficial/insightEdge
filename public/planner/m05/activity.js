(function () {
  var level = 0;
  IE.register({
  sound: true,
  settings: { scenes: "array", hintAfterSeconds: "number", hintRadius: "number" },
  preview: function (c) { return c.el("p", { class: "note", text: c.cfg.zoomNote }); },
  mount: function (c) {
    var cfg = c.cfg, el = c.el, S = c.svg, scene = cfg.scenes[level % cfg.scenes.length], VW = 300, VH = 400;
    var NS = "http://www.w3.org/2000/svg";
    function tone(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; function f(v) { return Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); } return "#" + [f(r), f(g), f(b)].map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join(""); }
    // Hidden objects: solid, shaded, no outlines. With no fill they draw as outline icons for the bar.
    function shape(name, x, y, s, fill, cls) {
      var k = s / 20, t = 'transform="translate(' + x + ' ' + y + ') scale(' + k + ')"';
      if (!fill) {
        var f0 = 'class="' + cls + '"';
        switch (name) {
          case "key": return '<g ' + t + '><path ' + f0 + ' d="M-10 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0zM0 -1.3h10v2.6h-1.6v3h-2.2v-3h-1.4v2h-2.2v-2H0z" transform="rotate(-28)"/></g>';
          case "leaf": return '<g ' + t + '><path ' + f0 + ' d="M-9 8C-9-4 0-10 10-10C10 2 3 9-9 8zM-9 8L4-4"/></g>';
          case "star": return '<g ' + t + '><path ' + f0 + ' d="M0-10L2.9-3.1L10-3.1L4.3 1.5L6.5 9L0 4.6L-6.5 9L-4.3 1.5L-10-3.1L-2.9-3.1Z"/></g>';
          case "teacup": return '<g ' + t + '><path ' + f0 + ' d="M-9-4h14v4a7 7 0 0 1-14 0zM5-2.5a3.5 3.5 0 0 1 0 6.5M-11 7h18"/></g>';
          case "feather": return '<g ' + t + '><path ' + f0 + ' d="M-9 9L8-8M8-8C1-8-6-3-8 6C-1 5 6 1 8-8z"/></g>';
          case "pencil": return '<g ' + t + '><path ' + f0 + ' d="M-9 9l2-6 11-11 4 4-11 11zM-7 3l4 4M2-6l4 4"/></g>';
          case "heart": return '<g ' + t + '><path ' + f0 + ' d="M0 8C-9 2-10-4-6-7c3-2 5 0 6 2c1-2 3-4 6-2c4 3 3 9-6 15z"/></g>';
          case "spoon": return '<g ' + t + '><g transform="rotate(-40)"><ellipse ' + f0 + ' cy="-5" rx="4.2" ry="5.6"/><path ' + f0 + ' d="M-1 0.5h2v10h-2z"/></g></g>';
          case "chilli": return '<g ' + t + '><path ' + f0 + ' d="M-10 7C-4 9 4 5 7-4c1-2-1-4-3-3C1 2-4 5-10 7zM6-5l3-5"/></g>';
          case "coin": return '<g ' + t + '><circle ' + f0 + ' r="8.5"/><circle ' + f0 + ' r="5.8"/></g>';
          case "butterfly": return '<g ' + t + '><path ' + f0 + ' d="M0 0C-4-9-11-8-10-2C-9 3-3 3 0 0zM0 0C4-9 11-8 10-2C9 3 3 3 0 0zM0 0C-3 4-8 8-6 9C-3 10 0 5 0 0zM0 0C3 4 8 8 6 9C3 10 0 5 0 0z"/></g>';
          case "bangle": return '<g ' + t + '><ellipse ' + f0 + ' rx="9.5" ry="7.5"/><ellipse ' + f0 + ' rx="6.8" ry="5"/></g>';
          case "clothespin": return '<g ' + t + '><g transform="rotate(25)"><path ' + f0 + ' d="M-3.5-10h7v20h-7zM0-10v20"/><circle ' + f0 + ' cy="-1" r="2.2"/></g></g>';
          case "flower": return '<g ' + t + '><path ' + f0 + ' d="M0-2C-3-10 3-10 0-2C6-8 9-3 1 0C8 4 5 9 0 2C-5 9-8 4-1 0C-9-3-6-8 0-2z"/><circle ' + f0 + ' r="2"/></g>';
          case "button": return '<g ' + t + '><circle ' + f0 + ' r="9"/><circle ' + f0 + ' cx="-2.6" cy="-2.6" r="1.2"/><circle ' + f0 + ' cx="2.6" cy="-2.6" r="1.2"/><circle ' + f0 + ' cx="-2.6" cy="2.6" r="1.2"/><circle ' + f0 + ' cx="2.6" cy="2.6" r="1.2"/></g>';
        }
        return "";
      }
      var dk = tone(fill, -.28), lt = tone(fill, .35);
      switch (name) {
        case "key": return '<g ' + t + '><g transform="rotate(-28)"><path fill="' + fill + '" fill-rule="evenodd" d="M-10 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0zM-6.6 0a1.7 1.7 0 1 1 3.4 0a1.7 1.7 0 1 1-3.4 0zM0 -1.3h10v2.6h-1.6v3h-2.2v-3h-1.4v2h-2.2v-2H0z"/><path d="M-9 -2a4.5 4.5 0 0 1 5-2.6M1 -.6h8" stroke="' + lt + '" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M-8 3.6a4.6 4.6 0 0 0 6.4 0M0 1.3h8.4" stroke="' + dk + '" stroke-width=".9" fill="none"/></g></g>';
        case "leaf": return '<g ' + t + '><path fill="' + fill + '" d="M-9 8C-9-4 0-10 10-10C10 2 3 9-9 8z"/><path fill="' + dk + '" opacity=".45" d="M-9 8C-2 2 4-4 10-10C10 2 3 9-9 8z"/><path d="M-9 8C-2 2 4-4 9-9M-3 3l-1-5M1 -1l-1-5M-3 3l5 1M1-1l5 1" stroke="' + lt + '" stroke-width=".8" fill="none" stroke-linecap="round"/></g>';
        case "star": return '<g ' + t + '><path fill="' + fill + '" d="M0-10L2.9-3.1L10-3.1L4.3 1.5L6.5 9L0 4.6L-6.5 9L-4.3 1.5L-10-3.1L-2.9-3.1Z"/><path fill="' + dk + '" opacity=".5" d="M0 0L4.3 1.5L6.5 9L0 4.6L-6.5 9L-4.3 1.5Z"/><path fill="' + lt + '" opacity=".6" d="M0-10L2.9-3.1L0 0L-2.9-3.1Z"/></g>';
        case "teacup": return '<g ' + t + '><ellipse cx="-2" cy="7" rx="10" ry="2" fill="' + dk + '"/><path fill="' + fill + '" d="M-9-4h14v4a7 7 0 0 1-14 0z"/><path d="M5-2.5a3.5 3.5 0 0 1 0 6.5" stroke="' + fill + '" stroke-width="1.8" fill="none"/><ellipse cx="-2" cy="-4" rx="7" ry="1.4" fill="#7A4B2E"/><path fill="' + dk + '" opacity=".35" d="M-2-4h7v4a7 7 0 0 1-7 7z"/><path d="M-7-1v2" stroke="#fff" stroke-width="1" opacity=".7" stroke-linecap="round"/></g>';
        case "feather": return '<g ' + t + '><path fill="' + fill + '" d="M8-8C1-8-6-3-8 6C-1 5 6 1 8-8z"/><path fill="' + dk + '" opacity=".4" d="M8-8C4-2 0 3-8 6C-1 5 6 1 8-8z"/><path d="M-9 9L7-7M-4 1l-2-3M-1-2l-1-3M2-4l0-3M-3 3l3 1M0 0l3 1M3-3l3 0" stroke="' + lt + '" stroke-width=".8" fill="none" stroke-linecap="round"/></g>';
        case "pencil": return '<g ' + t + '><path fill="' + fill + '" d="M-7 3l11-11 4 4-11 11z"/><path fill="' + dk + '" opacity=".45" d="M-5 5l11-11 2 2-11 11z"/><path fill="#F0D2A8" d="M-7 3l4 4-6 2z"/><path fill="#3A3330" d="M-8.2 6.6l1.6 1.6-2.4.8z"/><path fill="#E59AA0" d="M4-8l2-2 4 4-2 2z"/><path fill="#C9C2B4" d="M3-7l1-1 4 4-1 1z"/></g>';
        case "heart": return '<g ' + t + '><path fill="' + fill + '" d="M0 8C-9 2-10-4-6-7c3-2 5 0 6 2c1-2 3-4 6-2c4 3 3 9-6 15z"/><path fill="' + dk + '" opacity=".4" d="M0 8c6-4 9-8 8-12c2 5-1 9-8 12z"/><path d="M-6-4c1-2 3-2 4-1" stroke="' + lt + '" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>';
        case "spoon": return '<g ' + t + '><g transform="rotate(-40)"><rect x="-1.1" y="0" width="2.2" height="11" rx="1.1" fill="' + fill + '"/><ellipse cy="-5" rx="4.2" ry="5.6" fill="' + fill + '"/><ellipse cy="-4.4" rx="2.8" ry="4" fill="' + dk + '" opacity=".35"/><path d="M-2.6-8a3 4 0 0 1 2-1.8" stroke="#fff" stroke-width="1" fill="none" opacity=".8" stroke-linecap="round"/></g></g>';
        case "chilli": return '<g ' + t + '><path fill="' + fill + '" d="M-10 7C-4 9 4 5 7-4c1-2-1-4-3-3C1 2-4 5-10 7z"/><path fill="' + dk + '" opacity=".4" d="M-10 7C-4 9 4 5 7-4C4 2-2 6-10 7z"/><path d="M-5 4c3-1 6-3 8-7" stroke="' + lt + '" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/><path d="M5-5c1-2 2-4 4-5" stroke="#4E7F45" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
        case "coin": return '<g ' + t + '><circle r="8.5" fill="' + dk + '"/><circle r="7.8" fill="' + fill + '"/><circle r="5.8" fill="none" stroke="' + dk + '" stroke-width=".8"/><path d="M-2-3h4M-2-1h4M-1-3c3 0 3 3 0 3l3 4" stroke="' + dk + '" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M-5-4a6 6 0 0 1 4-2.4" stroke="' + lt + '" stroke-width="1" fill="none" stroke-linecap="round"/></g>';
        case "butterfly": return '<g ' + t + '><path fill="' + fill + '" d="M0 0C-4-9-11-8-10-2C-9 3-3 3 0 0zM0 0C4-9 11-8 10-2C9 3 3 3 0 0z"/><path fill="' + dk + '" d="M0 0C-3 4-8 8-6 9C-3 10 0 5 0 0zM0 0C3 4 8 8 6 9C3 10 0 5 0 0z"/><g fill="' + lt + '"><circle cx="-6" cy="-3" r="1.6"/><circle cx="6" cy="-3" r="1.6"/></g><path d="M0-4v9M0-4l-2-3M0-4l2-3" stroke="#3A3330" stroke-width="1" fill="none" stroke-linecap="round"/></g>';
        case "bangle": return '<g ' + t + '><ellipse rx="8.2" ry="6.2" fill="none" stroke="' + fill + '" stroke-width="2.8"/><ellipse rx="8.2" ry="6.2" fill="none" stroke="' + dk + '" stroke-width="1" stroke-dasharray="1.2 1.8" opacity=".7"/><path d="M-7-3a8 6 0 0 1 5-3" stroke="' + lt + '" stroke-width="1" fill="none" stroke-linecap="round"/></g>';
        case "clothespin": return '<g ' + t + '><g transform="rotate(25)"><rect x="-3.5" y="-10" width="3.4" height="20" rx="1.2" fill="' + fill + '"/><rect x=".1" y="-10" width="3.4" height="20" rx="1.2" fill="' + dk + '"/><circle cy="-1" r="2.2" fill="#9CA3AA"/><path d="M-2.6-9v7" stroke="' + lt + '" stroke-width=".8" stroke-linecap="round"/></g></g>';
        case "flower": return '<g ' + t + '><path fill="' + fill + '" d="M0-2C-3-10 3-10 0-2C6-8 9-3 1 0C8 4 5 9 0 2C-5 9-8 4-1 0C-9-3-6-8 0-2z"/><path fill="' + dk + '" opacity=".35" d="M1 0C8 4 5 9 0 2C-5 9-8 4-1 0z"/><circle r="2.2" fill="#F1D36A"/></g>';
        case "button": return '<g ' + t + '><circle r="9" fill="' + fill + '"/><circle r="6.5" fill="' + dk + '" opacity=".35"/><g fill="' + tone(fill, -.5) + '"><circle cx="-2.4" cy="-2.4" r="1.3"/><circle cx="2.4" cy="-2.4" r="1.3"/><circle cx="-2.4" cy="2.4" r="1.3"/><circle cx="2.4" cy="2.4" r="1.3"/></g><path d="M-6-4a7 7 0 0 1 4-3" stroke="' + lt + '" stroke-width="1" fill="none" stroke-linecap="round"/></g>';
      }
      return "";
    }
    // Original illustration: a cosy reading corner by a garden window. Painted with gradients and shadows.
    // Original illustration: a sunny Indian kitchen.
    var KITCHEN = '' +
      '<defs>' +
        '<linearGradient id="kw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0DDB8"/><stop offset="1" stop-color="#E2C795"/></linearGradient>' +
        '<pattern id="ktile" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#E9EEF0"/><rect width="20" height="20" fill="none" stroke="#C3CDD2" stroke-width="1.2"/><path d="M10 6l4 4-4 4-4-4z" fill="#8FB3C7" opacity=".55"/></pattern>' +
        '<linearGradient id="ksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8CC0DE"/><stop offset="1" stop-color="#DCEEF2"/></linearGradient>' +
        '<linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8E979F"/><stop offset=".35" stop-color="#EEF1F3"/><stop offset=".6" stop-color="#B9C1C7"/><stop offset="1" stop-color="#7D868E"/></linearGradient>' +
        '<linearGradient id="granite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B5A60"/><stop offset="1" stop-color="#3E3D42"/></linearGradient>' +
        '<linearGradient id="cab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98F5B"/><stop offset=".5" stop-color="#D9A372"/><stop offset="1" stop-color="#BE844F"/></linearGradient>' +
        '<linearGradient id="kfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9876A"/><stop offset="1" stop-color="#9A6A4F"/></linearGradient>' +
        '<radialGradient id="ksh"><stop offset="0" stop-color="#2A160C" stop-opacity=".4"/><stop offset="1" stop-color="#2A160C" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="tom" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#F07A5A"/><stop offset="1" stop-color="#B83A26"/></radialGradient>' +
        '<radialGradient id="oni" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#D7909A"/><stop offset="1" stop-color="#8E4558"/></radialGradient>' +
      '</defs>' +
      '<rect width="300" height="400" fill="url(#kw)"/>' +
      // window with a coconut tree
      '<rect x="176" y="26" width="108" height="104" rx="3" fill="#F7EEDC"/><rect x="183" y="33" width="94" height="90" fill="url(#ksky)"/>' +
      '<path d="M236 123c2-30 6-50 14-66" stroke="#7A5A3A" stroke-width="5" fill="none"/>' +
      '<g fill="#5E9A55"><path d="M250 57c-18-6-34 0-42 10c14-4 28-4 42-10z"/><path d="M250 57c14-12 30-12 38-6c-14 0-26 2-38 6z"/><path d="M250 57c-6-14-2-26 6-30c-2 12-2 20-6 30z"/><path d="M250 57c10 4 18 14 20 26c-8-8-14-16-20-26z"/></g>' +
      '<path d="M230 33v90M183 78h94" stroke="#F7EEDC" stroke-width="4"/>' +
      '<rect x="172" y="128" width="116" height="7" rx="2" fill="#E8D7B6"/>' +
      // tulsi pot on the sill
      '<path d="M252 112h20l-3 16h-14z" fill="#C46A45"/><path d="M252 112h20v3h-20z" fill="#A9573A"/>' +
      '<g fill="#5E8F52"><circle cx="262" cy="104" r="6"/><circle cx="256" cy="108" r="5"/><circle cx="268" cy="108" r="5"/><circle cx="262" cy="97" r="4"/></g>' +
      // wall calendar
      '<rect x="128" y="34" width="38" height="50" rx="2" fill="#FBF6EC"/><rect x="128" y="34" width="38" height="14" rx="2" fill="#D9645B"/><circle cx="147" cy="31" r="2" fill="#7A5A3A"/>' +
      '<g fill="#C9B79C"><rect x="133" y="53" width="5" height="4"/><rect x="141" y="53" width="5" height="4"/><rect x="149" y="53" width="5" height="4"/><rect x="157" y="53" width="5" height="4"/><rect x="133" y="61" width="5" height="4"/><rect x="141" y="61" width="5" height="4"/><rect x="149" y="61" width="5" height="4"/><rect x="157" y="61" width="5" height="4"/><rect x="133" y="69" width="5" height="4"/><rect x="141" y="69" width="5" height="4"/><rect x="149" y="69" width="5" height="4"/><rect x="157" y="69" width="5" height="4"/><rect x="133" y="77" width="5" height="3"/><rect x="141" y="77" width="5" height="3"/></g>' +
      // shelf with steel dabbas and glass jars
      '<rect x="8" y="92" width="114" height="6" rx="1.5" fill="#8A5A36"/><path d="M14 98l6 8M116 98l-6 8" stroke="#6E4429" stroke-width="3"/>' +
      '<g><rect x="12" y="66" width="20" height="26" rx="3" fill="url(#steel)"/><rect x="11" y="63" width="22" height="5" rx="2" fill="#C9D0D5"/>' +
        '<rect x="35" y="72" width="16" height="20" rx="3" fill="url(#steel)"/><rect x="34" y="69" width="18" height="5" rx="2" fill="#C9D0D5"/>' +
        '<rect x="55" y="70" width="17" height="22" rx="4" fill="#F1D36A" opacity=".85"/><rect x="55" y="66" width="17" height="5" rx="2" fill="#B98325"/>' +
        '<rect x="75" y="70" width="17" height="22" rx="4" fill="#D9824A" opacity=".85"/><rect x="75" y="66" width="17" height="5" rx="2" fill="#8E4F2C"/>' +
        '<rect x="95" y="70" width="17" height="22" rx="4" fill="#9DBA6A" opacity=".85"/><rect x="95" y="66" width="17" height="5" rx="2" fill="#5E7F3A"/>' +
        '<g fill="#fff" opacity=".5"><rect x="58" y="74" width="2" height="12" rx="1"/><rect x="78" y="74" width="2" height="12" rx="1"/><rect x="98" y="74" width="2" height="12" rx="1"/><rect x="16" y="70" width="2" height="18" rx="1"/></g></g>' +
      // hanging ladles
      '<rect x="20" y="118" width="92" height="3" rx="1.5" fill="#8E979F"/>' +
      '<g stroke="url(#steel)" stroke-width="3" stroke-linecap="round" fill="none"><path d="M34 121v24M56 121v28M78 121v22M100 121v26"/></g>' +
      '<g fill="url(#steel)"><ellipse cx="34" cy="148" rx="6" ry="4"/><ellipse cx="56" cy="152" rx="7" ry="4"/><rect x="73" y="143" width="10" height="7" rx="2"/><ellipse cx="100" cy="150" rx="5" ry="4"/></g>' +
      // tiled backsplash
      '<rect x="0" y="160" width="300" height="70" fill="url(#ktile)"/>' +
      // counter
      '<rect x="0" y="228" width="300" height="14" fill="url(#granite)"/><rect x="0" y="228" width="300" height="2" fill="#7A797E"/>' +
      '<g fill="#8A898E" opacity=".6"><circle cx="30" cy="234" r=".9"/><circle cx="90" cy="236" r=".9"/><circle cx="150" cy="233" r=".9"/><circle cx="210" cy="237" r=".9"/><circle cx="270" cy="234" r=".9"/></g>' +
      // stove and pressure cooker
      '<rect x="18" y="214" width="112" height="16" rx="3" fill="#2E2D31"/><rect x="18" y="214" width="112" height="3" rx="1.5" fill="#55545A"/>' +
      '<g fill="#1E1D21"><ellipse cx="46" cy="216" rx="15" ry="3"/><ellipse cx="102" cy="216" rx="15" ry="3"/></g><circle cx="60" cy="224" r="2.4" fill="#8E979F"/><circle cx="88" cy="224" r="2.4" fill="#8E979F"/>' +
      '<path d="M30 214c0-4 0-24 2-28h28c2 4 2 24 2 28z" fill="url(#steel)"/><ellipse cx="46" cy="186" rx="15" ry="3.4" fill="#D5DADD"/><path d="M60 188h26" stroke="#2E2D31" stroke-width="5" stroke-linecap="round"/><rect x="43" y="177" width="6" height="8" rx="2" fill="#2E2D31"/>' +
      '<path d="M88 214c-2-12 2-20 14-20s16 8 14 20z" fill="#3D3C41"/><path d="M92 200c6-4 14-4 20 0" stroke="#6E6D72" stroke-width="1.5" fill="none"/>' +
      // cutting board, tomatoes, onions
      '<rect x="150" y="218" width="78" height="11" rx="4" fill="#C79A63"/><rect x="150" y="218" width="78" height="3" rx="1.5" fill="#DDB585"/>' +
      '<circle cx="166" cy="212" r="8" fill="url(#tom)"/><path d="M163 205l3 2 3-2" stroke="#4E7F45" stroke-width="1.6" fill="none"/><circle cx="182" cy="214" r="6.5" fill="url(#tom)"/>' +
      '<circle cx="204" cy="212" r="8" fill="url(#oni)"/><path d="M204 204v-4" stroke="#B9839A" stroke-width="1.5"/><path d="M197 212c3-4 11-4 14 0" stroke="#E6B9C4" stroke-width=".8" fill="none"/>' +
      '<path d="M214 224l26-14" stroke="#8E979F" stroke-width="3" stroke-linecap="round"/><path d="M234 213l14-8" stroke="#2E2D31" stroke-width="4" stroke-linecap="round"/>' +
      // steel tumbler and plate stand on the right
      '<path d="M258 228l-3-22h18l-3 22z" fill="url(#steel)"/><ellipse cx="264" cy="206" rx="9" ry="2" fill="#E4E8EB"/>' +
      // cabinets
      '<rect x="0" y="242" width="300" height="98" fill="url(#cab)"/>' +
      '<g fill="none" stroke="#A8743F" stroke-width="2"><rect x="8" y="250" width="66" height="82" rx="3"/><rect x="80" y="250" width="66" height="82" rx="3"/><rect x="152" y="250" width="66" height="38" rx="3"/><rect x="152" y="294" width="66" height="38" rx="3"/><rect x="224" y="250" width="68" height="82" rx="3"/></g>' +
      '<g fill="#8E979F"><rect x="64" y="282" width="4" height="16" rx="2"/><rect x="86" y="282" width="4" height="16" rx="2"/><rect x="177" y="266" width="16" height="4" rx="2"/><rect x="177" y="310" width="16" height="4" rx="2"/><rect x="230" y="282" width="4" height="16" rx="2"/></g>' +
      '<g stroke="#E6B887" stroke-width="1" opacity=".5"><path d="M14 256v70M86 256v70M230 256v70"/></g>' +
      // floor
      '<rect x="0" y="340" width="300" height="60" fill="url(#kfloor)"/><rect x="0" y="338" width="300" height="4" fill="#6E4429"/>' +
      '<g stroke="#8A5A40" stroke-width="1" opacity=".6"><path d="M0 362h300M0 384h300M50 342v20M130 342v20M210 342v20M290 342v20M10 362v22M90 362v22M170 362v22M250 362v22M50 384v16M130 384v16M210 384v16"/></g>' +
      // vegetable basket on the floor
      '<ellipse cx="236" cy="390" rx="42" ry="5" fill="url(#ksh)"/>' +
      '<path d="M198 360h76l-8 28h-60z" fill="#B88A55"/><g stroke="#8E6438" stroke-width="1"><path d="M201 368h70M203 376h66M205 383h62"/></g>' +
      '<circle cx="216" cy="358" r="9" fill="url(#oni)"/><circle cx="234" cy="356" r="10" fill="url(#oni)"/><circle cx="254" cy="358" r="9" fill="#C9A35F"/><circle cx="244" cy="350" r="7" fill="#D9B46A"/>' +
      // mat on the floor
      '<ellipse cx="90" cy="380" rx="66" ry="12" fill="#C46A45"/><ellipse cx="90" cy="380" rx="56" ry="8" fill="none" stroke="#F1D36A" stroke-width="1.5" stroke-dasharray="4 3"/>';
    // Original illustration: a city balcony at dusk.
    var BALCONY = '' +
      '<defs>' +
        '<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E5A9A"/><stop offset=".55" stop-color="#B27FA0"/><stop offset="1" stop-color="#F2B98A"/></linearGradient>' +
        '<linearGradient id="bwall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C98E6E"/><stop offset="1" stop-color="#B57A5C"/></linearGradient>' +
        '<linearGradient id="bfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8644A"/><stop offset="1" stop-color="#94483A"/></linearGradient>' +
        '<linearGradient id="cane" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B07C45"/><stop offset=".5" stop-color="#D3A267"/><stop offset="1" stop-color="#A06C38"/></linearGradient>' +
        '<linearGradient id="bpot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C4C31"/><stop offset=".4" stop-color="#C4704C"/><stop offset="1" stop-color="#8C4129"/></linearGradient>' +
        '<radialGradient id="bulb"><stop offset="0" stop-color="#FFF0B8"/><stop offset=".4" stop-color="#FFD77A" stop-opacity=".6"/><stop offset="1" stop-color="#FFD77A" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="bsh"><stop offset="0" stop-color="#2A160C" stop-opacity=".45"/><stop offset="1" stop-color="#2A160C" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="cush2" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#7FA9D0"/><stop offset="1" stop-color="#4C73A0"/></radialGradient>' +
      '</defs>' +
      '<rect width="300" height="400" fill="url(#dusk)"/>' +
      // moon and stars
      '<circle cx="60" cy="46" r="16" fill="#FCEFD2"/><circle cx="67" cy="41" r="14" fill="#6A62A0"/>' +
      '<g fill="#F7E7B8"><circle cx="120" cy="30" r="1.4"/><circle cx="168" cy="54" r="1.1"/><circle cx="208" cy="24" r="1.5"/><circle cx="262" cy="46" r="1.2"/><circle cx="246" cy="78" r="1"/><circle cx="140" cy="80" r="1"/><circle cx="28" cy="96" r="1.2"/></g>' +
      // city behind
      '<g fill="#7A6496"><rect x="0" y="150" width="40" height="110"/><rect x="44" y="126" width="34" height="134"/><rect x="82" y="160" width="46" height="100"/><rect x="132" y="138" width="30" height="122"/><rect x="166" y="170" width="52" height="90"/><rect x="222" y="120" width="40" height="140"/><rect x="266" y="156" width="34" height="104"/></g>' +
      '<g fill="#F5C978" opacity=".85"><rect x="8" y="160" width="5" height="6"/><rect x="22" y="182" width="5" height="6"/><rect x="52" y="140" width="5" height="6"/><rect x="64" y="170" width="5" height="6"/><rect x="92" y="176" width="5" height="6"/><rect x="110" y="196" width="5" height="6"/><rect x="140" y="150" width="5" height="6"/><rect x="176" y="186" width="5" height="6"/><rect x="200" y="200" width="5" height="6"/><rect x="232" y="136" width="5" height="6"/><rect x="246" y="166" width="5" height="6"/><rect x="276" y="172" width="5" height="6"/></g>' +
      // right wall with a door frame
      '<rect x="262" y="0" width="38" height="330" fill="url(#bwall)"/><rect x="262" y="0" width="5" height="330" fill="#9C6A4E"/>' +
      // string lights
      '<path d="M0 74q75 34 150 10t150 4" stroke="#3E3A4A" stroke-width="1.2" fill="none"/>' +
      '<g><circle cx="24" cy="86" r="10" fill="url(#bulb)"/><circle cx="62" cy="98" r="10" fill="url(#bulb)"/><circle cx="102" cy="98" r="10" fill="url(#bulb)"/><circle cx="142" cy="88" r="10" fill="url(#bulb)"/><circle cx="186" cy="78" r="10" fill="url(#bulb)"/><circle cx="228" cy="76" r="10" fill="url(#bulb)"/><circle cx="270" cy="84" r="10" fill="url(#bulb)"/></g>' +
      '<g fill="#FFF3C4"><circle cx="24" cy="86" r="2.6"/><circle cx="62" cy="98" r="2.6"/><circle cx="102" cy="98" r="2.6"/><circle cx="142" cy="88" r="2.6"/><circle cx="186" cy="78" r="2.6"/><circle cx="228" cy="76" r="2.6"/><circle cx="270" cy="84" r="2.6"/></g>' +
      // clothes line
      '<path d="M0 132q130 14 262 0" stroke="#E8E2D8" stroke-width="1" fill="none"/>' +
      '<path d="M30 134h34l-2 46h-30z" fill="#E59AA0"/><path d="M36 134v44M58 134v44" stroke="#C97A82" stroke-width="1"/>' +
      '<path d="M92 138h30v30h-30z" fill="#F1D36A"/><path d="M92 146h30M92 156h30" stroke="#D9B04A" stroke-width="1.5"/>' +
      '<path d="M150 139l20 0 4 10-6 2v34h-16v-34l-6-2z" fill="#7FA9D0"/>' +
      '<path d="M200 137h40l-3 24h-34z" fill="#F7F1E6"/><path d="M204 150h32" stroke="#D9645B" stroke-width="2"/>' +
      // railing wall and bars
      '<rect x="0" y="250" width="262" height="12" fill="#3E3A4A"/><rect x="0" y="250" width="262" height="2" fill="#6E6880"/>' +
      '<g stroke="#3E3A4A" stroke-width="3"><path d="M10 262v68M30 262v68M50 262v68M70 262v68M90 262v68M110 262v68M130 262v68M150 262v68M170 262v68M190 262v68M210 262v68M230 262v68M250 262v68"/></g>' +
      '<rect x="0" y="300" width="262" height="4" fill="#3E3A4A"/>' +
      // floor tiles
      '<rect x="0" y="330" width="300" height="70" fill="url(#bfloor)"/><rect x="0" y="328" width="300" height="4" fill="#6E3326"/>' +
      '<g stroke="#7E3A2C" stroke-width="1" opacity=".55"><path d="M0 352h300M0 376h300M40 332v20M110 332v20M180 332v20M250 332v20M0 352M75 352v24M145 352v24M215 352v24M285 352v24M40 376v24M110 376v24M180 376v24M250 376v24"/></g>' +
      // money plant climbing the wall
      '<g fill="#5E9A55"><path d="M276 330c-6-20-2-50 4-80c4-30 2-60-6-90" stroke="#4E7F45" stroke-width="2" fill="none"/><ellipse cx="268" cy="300" rx="7" ry="5"/><ellipse cx="286" cy="270" rx="7" ry="5"/><ellipse cx="272" cy="236" rx="7" ry="5"/><ellipse cx="288" cy="204" rx="7" ry="5"/><ellipse cx="270" cy="176" rx="6" ry="4.5"/></g>' +
      // pots with marigolds
      '<ellipse cx="44" cy="374" rx="40" ry="5" fill="url(#bsh)"/>' +
      '<path d="M8 330h36l-5 40h-26z" fill="url(#bpot)"/><rect x="6" y="326" width="40" height="6" rx="2" fill="#A9573A"/>' +
      '<g fill="#4E7F45"><circle cx="18" cy="318" r="9"/><circle cx="34" cy="316" r="10"/><circle cx="26" cy="306" r="8"/></g>' +
      '<g fill="#F2A33A"><circle cx="16" cy="312" r="4.5"/><circle cx="30" cy="304" r="5"/><circle cx="38" cy="318" r="4.5"/><circle cx="24" cy="322" r="4"/></g><g fill="#E07F25"><circle cx="16" cy="312" r="2"/><circle cx="30" cy="304" r="2.2"/><circle cx="38" cy="318" r="2"/></g>' +
      '<path d="M52 344h26l-4 28h-18z" fill="url(#bpot)"/><g fill="#5E9A55"><path d="M65 344c-10-12-8-26 0-30c6 6 8 18 0 30z"/><path d="M65 344c8-12 18-14 22-10c-4 8-12 10-22 10z"/></g>' +
      // cane chair with cushion
      '<ellipse cx="180" cy="384" rx="56" ry="6" fill="url(#bsh)"/>' +
      '<path d="M140 300c-4-40 8-70 40-74c32 4 44 34 40 74z" fill="url(#cane)"/>' +
      '<g stroke="#8E5D2F" stroke-width="1" opacity=".55" fill="none"><path d="M150 296c-2-30 6-52 30-58M210 296c2-30-6-52-30-58M144 270h72M146 250h68M152 234h56"/></g>' +
      '<path d="M134 300h92l-6 20h-80z" fill="#A06C38"/><path d="M144 320l-6 60M216 320l6 60M180 320v62" stroke="#8E5D2F" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M144 300c4-12 20-18 36-18s32 6 36 18z" fill="url(#cush2)"/>' +
      // stool with chai glass and a book
      '<ellipse cx="102" cy="388" rx="26" ry="4" fill="url(#bsh)"/>' +
      '<rect x="80" y="344" width="44" height="7" rx="3" fill="#7A4A2D"/><path d="M86 351l-4 34M118 351l4 34" stroke="#5E3822" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M88 344l-1-14h10l-1 14z" fill="#E8C9A0" opacity=".85"/><path d="M88 334h9" stroke="#B9783E" stroke-width="4"/>' +
      '<rect x="100" y="338" width="20" height="6" rx="1" fill="#D9645B"/><rect x="101" y="336" width="18" height="2" fill="#F7F1E6"/>';
    var ART = {};
    ART.reading = '' +
      '<defs>' +
        '<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9A982"/><stop offset="1" stop-color="#C48E66"/></linearGradient>' +
        '<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E5D3B"/><stop offset="1" stop-color="#6E4429"/></linearGradient>' +
        '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FAFD0"/><stop offset="1" stop-color="#CFE3EC"/></linearGradient>' +
        '<linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6A3F27"/><stop offset=".5" stop-color="#85553A"/><stop offset="1" stop-color="#5E3822"/></linearGradient>' +
        '<linearGradient id="shelfIn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3F2517"/><stop offset=".5" stop-color="#55331F"/><stop offset="1" stop-color="#3B2215"/></linearGradient>' +
        '<linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9E4F5A"/><stop offset=".3" stop-color="#C2707A"/><stop offset=".55" stop-color="#A3545F"/><stop offset=".8" stop-color="#C67680"/><stop offset="1" stop-color="#94464F"/></linearGradient>' +
        '<radialGradient id="chair" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#4F9597"/><stop offset="1" stop-color="#25595C"/></radialGradient>' +
        '<linearGradient id="arm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2B6467"/><stop offset=".45" stop-color="#3F8285"/><stop offset="1" stop-color="#235255"/></linearGradient>' +
        '<radialGradient id="cushion" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#E8B54C"/><stop offset="1" stop-color="#C18A26"/></radialGradient>' +
        '<radialGradient id="rug" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#B9583F"/><stop offset="1" stop-color="#93402D"/></radialGradient>' +
        '<linearGradient id="pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9C4C31"/><stop offset=".4" stop-color="#C4704C"/><stop offset="1" stop-color="#8C4129"/></linearGradient>' +
        '<linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9CB92"/><stop offset=".5" stop-color="#F6E3B8"/><stop offset="1" stop-color="#DDB979"/></linearGradient>' +
        '<radialGradient id="glow"><stop offset="0" stop-color="#FFE7AE" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7AE" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4DC" stop-opacity=".28"/><stop offset="1" stop-color="#FFF4DC" stop-opacity="0"/></linearGradient>' +
        '<radialGradient id="pot2" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6E9CC9"/><stop offset="1" stop-color="#2D5785"/></radialGradient>' +
        '<radialGradient id="cat" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#A9A49C"/><stop offset="1" stop-color="#6F6A63"/></radialGradient>' +
        '<radialGradient id="shadow"><stop offset="0" stop-color="#2A160C" stop-opacity=".45"/><stop offset="1" stop-color="#2A160C" stop-opacity="0"/></radialGradient>' +
        '<pattern id="paper" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M6 0v12" stroke="#B57E58" stroke-width="1" opacity=".18"/><circle cx="0" cy="6" r="1" fill="#E9C9A4" opacity=".35"/></pattern>' +
      '</defs>' +
      // wall and floor
      '<rect width="300" height="400" fill="url(#wall)"/><rect width="300" height="300" fill="url(#paper)"/>' +
      '<rect y="292" width="300" height="10" fill="#5E3822"/><rect y="300" width="300" height="100" fill="url(#floor)"/>' +
      '<g stroke="#5A3520" stroke-width="1" opacity=".55"><path d="M0 322h300M0 348h300M0 378h300"/><path d="M60 300v22M170 300v22M250 300v22M20 322v26M120 322v26M220 322v26M80 348v30M190 348v30M280 348v30M40 378v22M150 378v22"/></g>' +
      '<g stroke="#A87452" stroke-width=".6" opacity=".35" fill="none"><path d="M5 311c30 2 60-2 90 1M120 334c40 2 70-1 100 1M30 362c40 3 80 0 120 2M160 390c30 1 60-2 120 0"/></g>' +
      // window and garden
      '<rect x="126" y="32" width="148" height="140" rx="3" fill="#EFE4D2"/><rect x="126" y="32" width="148" height="140" rx="3" fill="none" stroke="#C9B79C" stroke-width="1"/>' +
      '<rect x="134" y="40" width="132" height="124" fill="url(#sky)"/>' +
      '<circle cx="236" cy="66" r="22" fill="#FFF1C9" opacity=".5"/><circle cx="236" cy="66" r="10" fill="#FBE3A2"/>' +
      '<path d="M134 122c22-16 46-18 68-8s42 6 64-6v56H134z" fill="#8DB27A"/>' +
      '<path d="M134 140c30-14 62-8 92 2c14 4 28 2 40-4v26H134z" fill="#5F8E54"/>' +
      '<g fill="#47753F"><circle cx="158" cy="118" r="9"/><circle cx="166" cy="112" r="8"/><rect x="161" y="118" width="3" height="14" fill="#5E3A24"/><circle cx="252" cy="112" r="7"/><circle cx="246" cy="117" r="6"/></g>' +
      '<g fill="#E6879A"><circle cx="146" cy="152" r="2.6"/><circle cx="170" cy="148" r="2.2"/><circle cx="212" cy="154" r="2.6"/><circle cx="246" cy="150" r="2.2"/></g>' +
      '<g fill="#F4C54F"><circle cx="158" cy="156" r="2.2"/><circle cx="196" cy="155" r="2.2"/><circle cx="232" cy="158" r="2.2"/></g>' +
      '<path d="M200 40v124M134 102h132" stroke="#EFE4D2" stroke-width="5"/>' +
      '<rect x="118" y="164" width="164" height="10" rx="1.5" fill="#E3D3B8"/><rect x="118" y="172" width="164" height="3" fill="#B59B78"/>' +
      // sill plant and jar
      '<path d="M238 150h18l-2.5 14h-13z" fill="url(#pot)"/>' +
      '<g fill="#5E8F52"><path d="M247 150c-6-10-4-18 0-22c4 4 6 12 0 22z"/><path d="M247 150c-12-4-14-12-12-16c6 2 12 8 12 16z"/></g><path d="M247 150c10-6 14-12 13-17c-6 1-12 8-13 17z" fill="#46773E"/>' +
      '<path d="M144 150h14l-1 14h-12z" fill="#9C86C2"/><path d="M144 150h14v3h-14z" fill="#7F68A8"/>' +
      // light beam from the window
      '<path d="M134 164h132l40 236H96z" fill="url(#beam)"/>' +
      // curtains
      '<path d="M112 26c9 40 7 100-2 154h26c-6-52-6-112 4-154z" fill="url(#curtain)"/>' +
      '<path d="M288 26c-9 40-7 100 2 154h-26c6-52 6-112-4-154z" fill="url(#curtain)"/>' +
      '<path d="M110 178c8 4 18 4 26 0M290 178c-8 4-18 4-26 0" stroke="#7E3A44" stroke-width="2" fill="none" opacity=".5"/>' +
      '<rect x="104" y="21" width="192" height="5" rx="2.5" fill="#8A6A3E"/><circle cx="104" cy="23.5" r="4" fill="#A9864E"/><circle cx="296" cy="23.5" r="4" fill="#A9864E"/>' +
      // bookshelf
      '<ellipse cx="56" cy="300" rx="56" ry="6" fill="url(#shadow)"/>' +
      '<rect x="8" y="34" width="96" height="266" rx="3" fill="url(#wood)"/><rect x="15" y="41" width="82" height="252" fill="url(#shelfIn)"/>' +
      '<g fill="#7A4C30"><rect x="15" y="94" width="82" height="7"/><rect x="15" y="148" width="82" height="7"/><rect x="15" y="202" width="82" height="7"/><rect x="15" y="256" width="82" height="7"/></g>' +
      '<g fill="#9A6A48" opacity=".7"><rect x="15" y="94" width="82" height="1.5"/><rect x="15" y="148" width="82" height="1.5"/><rect x="15" y="202" width="82" height="1.5"/><rect x="15" y="256" width="82" height="1.5"/></g>' +
      // books, shelf 1
      '<rect x="18" y="60" width="9" height="34" fill="#2F6E78"/><rect x="28" y="54" width="8" height="40" fill="#A6463A"/><rect x="37" y="62" width="10" height="32" fill="#D49A2A"/><rect x="48" y="57" width="7" height="37" fill="#2E4A6B"/><path d="M58 94l8-34l8 2l-8 34z" fill="#7B4A6A"/><rect x="78" y="64" width="15" height="30" rx="2" fill="#E9DCC0"/><rect x="78" y="70" width="15" height="2" fill="#B49B78"/>' +
      // shelf 2: books, a mustard book behind the key, a bowl
      '<rect x="18" y="112" width="10" height="36" fill="#D49A2A"/><rect x="29" y="118" width="9" height="30" fill="#2F6E78"/><rect x="39" y="114" width="7" height="34" fill="#8A5A2B"/><rect x="47" y="116" width="15" height="32" fill="#C9902C"/>' +
      '<rect x="63" y="110" width="9" height="38" fill="#2E4A6B"/><rect x="73" y="116" width="8" height="32" fill="#7A8A3A"/><rect x="82" y="120" width="12" height="28" fill="#A6463A"/>' +
      // shelf 3: stacked books + plant
      '<rect x="19" y="168" width="70" height="8" fill="#2F6E78"/><rect x="21" y="176" width="66" height="9" fill="#D49A2A"/><rect x="18" y="185" width="72" height="9" fill="#A6463A"/><rect x="23" y="194" width="62" height="8" fill="#2E4A6B"/>' +
      '<g fill="#D9C7A0" opacity=".6"><rect x="19" y="171" width="70" height="1"/><rect x="21" y="180" width="66" height="1"/><rect x="18" y="189" width="72" height="1"/><rect x="23" y="197" width="62" height="1"/></g>' +
      // shelf 4: books + vase
      '<rect x="18" y="222" width="8" height="34" fill="#7A8A3A"/><rect x="27" y="218" width="10" height="38" fill="#E9DCC0"/><rect x="38" y="224" width="9" height="32" fill="#7B4A6A"/>' +
      '<path d="M64 256c-8-2-10-12-6-18c2-3 3-6 2-9h12c-1 3 0 6 2 9c4 6 2 16-6 18z" fill="url(#pot2)"/><path d="M62 236c-1 6 0 12 2 16" stroke="#9EC0E0" stroke-width="1.5" fill="none" opacity=".7"/>' +
      // bottom shelf: basket
      '<path d="M22 292h60l-4-24h-52z" fill="#B88A55"/><g stroke="#8E6438" stroke-width="1"><path d="M26 274h52M25 280h54M24 286h56"/></g>' +
      // floor lamp with warm glow
      '<circle cx="101" cy="108" r="46" fill="url(#glow)"/>' +
      '<path d="M101 122v186" stroke="#9C7A3E" stroke-width="2.6"/><path d="M102 122v186" stroke="#D8B670" stroke-width=".8"/>' +
      '<ellipse cx="101" cy="310" rx="13" ry="3.5" fill="#7F612F"/>' +
      '<path d="M114 122h-26l7-32h12z" fill="url(#shade)"/><path d="M88 122h26" stroke="#C9A35F" stroke-width="1.5"/>' +
      // rug
      '<ellipse cx="160" cy="362" rx="134" ry="32" fill="#4B2A18" opacity=".35"/>' +
      '<ellipse cx="160" cy="358" rx="130" ry="30" fill="url(#rug)"/>' +
      '<ellipse cx="160" cy="358" rx="114" ry="23" fill="none" stroke="#E9D3B0" stroke-width="2" stroke-dasharray="5 4"/>' +
      '<ellipse cx="160" cy="358" rx="96" ry="16" fill="none" stroke="#D9A441" stroke-width="1.2"/>' +
      '<g fill="#D9A441"><path d="M70 356l3-3 3 3-3 3z"/><path d="M98 372l3-3 3 3-3 3z"/><path d="M146 380l3-3 3 3-3 3z"/><path d="M200 376l3-3 3 3-3 3z"/><path d="M250 360l3-3 3 3-3 3z"/><path d="M100 342l3-3 3 3-3 3z"/><path d="M160 346l3-3 3 3-3 3z"/></g>' +
      '<g fill="#E9D3B0"><circle cx="84" cy="364" r="1.6"/><circle cx="128" cy="374" r="1.6"/><circle cx="178" cy="366" r="1.6"/><circle cx="226" cy="370" r="1.6"/></g>' +
      // armchair
      '<ellipse cx="170" cy="318" rx="70" ry="8" fill="url(#shadow)"/>' +
      '<path d="M122 204c0-16 11-25 24-25h48c13 0 24 9 24 25v62h-96z" fill="url(#chair)"/>' +
      '<path d="M140 186c10-4 50-4 60 0" stroke="#6AA9AB" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M170 182v80" stroke="#245558" stroke-width="1.2" opacity=".5"/>' +
      '<rect x="108" y="234" width="26" height="74" rx="12" fill="url(#arm)"/><rect x="206" y="234" width="26" height="74" rx="12" fill="url(#arm)"/>' +
      '<rect x="128" y="262" width="84" height="40" rx="8" fill="#347779"/><rect x="128" y="262" width="84" height="8" rx="4" fill="#4A8F91"/>' +
      '<path d="M124 306v14M216 306v14" stroke="#4A2C1A" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M140 222c8-10 20-12 30-6c10-6 24-2 28 8c2 10-2 26-12 32h-36c-10-6-14-22-10-34z" fill="url(#cushion)"/>' +
      '<path d="M148 228c10 6 26 6 40 0" stroke="#A9761C" stroke-width="1.5" fill="none"/>' +
      '<path d="M134 266c18-7 40-7 54 0l-4 20h-46z" fill="#C97A82"/><path d="M136 284h46" stroke="#A65A63" stroke-width="1"/>' +
      '<g stroke="#E2B7BB" stroke-width="1"><path d="M140 286v5M146 286v5M152 286v5M158 286v5M164 286v5M170 286v5M176 286v5"/></g>' +
      // side table + teapot
      '<ellipse cx="263" cy="310" rx="28" ry="4" fill="url(#shadow)"/>' +
      '<rect x="234" y="238" width="58" height="7" rx="2" fill="#7A4A2D"/><rect x="234" y="238" width="58" height="2" fill="#9E6A47"/>' +
      '<path d="M243 245v63M283 245v63" stroke="#5E3822" stroke-width="4.5"/><path d="M243 280h40" stroke="#5E3822" stroke-width="2.5"/>' +
      '<path d="M247 238c0-15 8-21 16-21s16 6 16 21z" fill="url(#pot2)"/><path d="M279 228c7-3 11 2 10 9M247 229c-7 0-9 4-9 7" stroke="#2D5785" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="263" cy="217" rx="6" ry="2" fill="#2D5785"/><circle cx="263" cy="213" r="3" fill="#4C7BAF"/><path d="M253 226a8 8 0 0 1 5-6" stroke="#CFE1F2" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>' +
      // cat
      '<ellipse cx="224" cy="356" rx="30" ry="5" fill="#3A1F10" opacity=".3"/>' +
      '<g transform="translate(222 344)"><path d="M24 4c10 0 12-10 4-12" stroke="#78736C" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse rx="26" ry="12.5" fill="url(#cat)"/>' +
        '<g stroke="#5F5A54" stroke-width="1.6" stroke-linecap="round" opacity=".7"><path d="M-4-11c1 5 0 9-2 12M4-12c1 5 0 10-2 13M12-10c1 4 0 8-2 11"/></g>' +
        '<circle cx="-22" cy="-6" r="9.5" fill="url(#cat)"/><path d="M-30-11l2-9l6 6M-20-13l4-8l3 8" fill="#8C8780"/><path d="M-28-13l1-4l2 2M-18-14l2-4l1 3" fill="#D9A8A0"/>' +
        '<path d="M-27-5q2 1.5 4 0M-20-5q2 1.5 4 0" stroke="#3A332C" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M-22-1.5l-1 1h2z" fill="#C98A86"/></g>' +
      // big plant on the floor
      '<ellipse cx="40" cy="378" rx="30" ry="4" fill="url(#shadow)"/>' +
      '<path d="M14 334h52l-7 42h-38z" fill="url(#pot)"/><rect x="12" y="330" width="56" height="7" rx="2" fill="#A9573A"/>' +
      '<g fill="#4E7F45"><path d="M40 334c-20-10-30-30-24-50c14 8 24 26 24 50z"/><path d="M40 334c-16 0-32-8-37-22c14-2 29 7 37 22z"/></g>' +
      '<g fill="#3E6A38"><path d="M40 334c4-26 16-44 30-48c2 18-10 40-30 48z"/><path d="M40 334c-6-26-2-48 8-60c8 14 6 42-8 60z"/></g>' +
      '<g stroke="#7FAA6E" stroke-width=".8" fill="none" opacity=".7"><path d="M40 334c-6-14-12-28-22-46M40 334c6-16 14-30 28-44M40 334c-2-20 0-40 7-56"/></g>' +
      '<path d="M40 334c10-8 24-10 34-6c-6 8-20 10-34 6z" fill="#5C8F50"/>';
    ART.kitchen = KITCHEN; ART.balcony = BALCONY;
    var art = ART[scene.art] || ART.reading;
    var wrapSvg = '<svg xmlns="' + NS + '" viewBox="0 0 ' + VW + ' ' + VH + '">' + art;
    scene.objects.forEach(function (o, i) { wrapSvg += shape(o.name, o.x / 100 * VW, o.y / 100 * VH, o.size, o.colour); });
    wrapSvg += '<g class="marks"></g></svg>';
    var sceneEl = el("div", { class: "scene", html: wrapSvg });
    var vp = el("div", { class: "viewport", role: "img", "aria-label": scene.label || scene.name }, [sceneEl]);
    var bar = el("div", { class: "bar" });
    var items = scene.objects.map(function (o) {
      var it = el("div", { class: "it", html: '<svg viewBox="-14 -14 28 28">' + shape(o.name, 0, 0, 20, null, "shape") + '</svg>' });
      it.appendChild(el("span", { text: o.label })); bar.appendChild(it); return it;
    });
    var hintBtn = el("button", { class: "soft small hidden fade-in", text: cfg.hintLabel });
    c.area.style.justifyContent = "flex-start";
    c.area.append(vp, bar, hintBtn);
    var svgEl = sceneEl.querySelector("svg"), marks = svgEl.querySelector(".marks");
    var found = scene.objects.map(function () { return false; }), lastFind = Date.now();

    // zoom + pan
    var z = 1, tx = 0, ty = 0, pts = new Map(), startDist = 0, startZ = 1, moved = 0, last = null;
    function apply() { var r = vp.getBoundingClientRect(); tx = Math.min(0, Math.max(r.width - r.width * z, tx)); ty = Math.min(0, Math.max(r.height - r.height * z, ty)); sceneEl.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + z + ")"; }
    vp.addEventListener("pointerdown", function (e) { try { vp.setPointerCapture(e.pointerId); } catch (_) {}; pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; last = [e.clientX, e.clientY]; if (pts.size === 2) { var a = Array.from(pts.values()); startDist = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); startZ = z; } });
    vp.addEventListener("pointermove", function (e) {
      if (!pts.has(e.pointerId)) return; var prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) {
        var a = Array.from(pts.values()), d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]), r = vp.getBoundingClientRect();
        var mx = (a[0][0] + a[1][0]) / 2 - r.left, my = (a[0][1] + a[1][1]) / 2 - r.top, nz = Math.max(1, Math.min(3, startZ * d / startDist));
        tx = mx - (mx - tx) * nz / z; ty = my - (my - ty) * nz / z; z = nz; moved = 99; apply();
      } else if (pts.size === 1 && z > 1) { tx += e.clientX - prev[0]; ty += e.clientY - prev[1]; moved += Math.abs(e.clientX - prev[0]) + Math.abs(e.clientY - prev[1]); apply(); }
      else moved += Math.abs(e.clientX - prev[0]) + Math.abs(e.clientY - prev[1]);
    });
    function upH(e) { var wasOne = pts.size === 1; pts.delete(e.pointerId); if (wasOne && moved < 10) tap(e.clientX, e.clientY); }
    vp.addEventListener("pointerup", upH); vp.addEventListener("pointercancel", function (e) { pts.delete(e.pointerId); });

    function toScene(cx, cy) { var r = vp.getBoundingClientRect(); var sx = (cx - r.left - tx) / z, sy = (cy - r.top - ty) / z; return [sx / r.width * VW, sy / r.height * VH, r.width / VW * z]; }
    function mark(tag, attrs) { var n = S(tag, attrs); marks.appendChild(n); return n; }
    function tap(cx, cy) {
      var p = toScene(cx, cy), scale = p[2], best = -1, bd = 1e9;
      scene.objects.forEach(function (o, i) {
        if (found[i]) return; var ox = o.x / 100 * VW, oy = o.y / 100 * VH, d = Math.hypot(p[0] - ox, p[1] - oy) * scale;
        var hit = Math.max(28, o.size * scale * 0.7); if (d <= hit && d < bd) { bd = d; best = i; }
      });
      if (best < 0) {
        var rp = mark("circle", { class: "ripple", cx: p[0], cy: p[1], r: 2 });
        if (c.reduced) { setTimeout(function () { rp.remove(); }, 400); return; }
        var t0 = performance.now(); (function grow(now) { var k = (now - t0) / 500; rp.setAttribute("r", 2 + 10 * k); rp.style.opacity = 0.5 * (1 - k); if (k < 1) requestAnimationFrame(grow); else rp.remove(); })(t0);
        return;
      }
      var o = scene.objects[best]; found[best] = true; lastFind = Date.now(); hintBtn.classList.add("hidden");
      var ring = mark("circle", { class: "found-ring", cx: o.x / 100 * VW, cy: o.y / 100 * VH, r: o.size * 0.85 });
      ring.animate([{ opacity: 0, transform: "scale(.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 700, easing: "ease-out", fill: "both" }).ready;
      ring.style.transformBox = "fill-box"; ring.style.transformOrigin = "center";
      items[best].classList.add("got"); items[best].querySelector(".shape").setAttribute("fill", o.colour);
      [].forEach.call(items[best].querySelectorAll(".shape"), function (n) { n.style.fill = o.colour; });
      c.tone(880, 0.25, { vol: 0.04 }); c.tone(1320, 0.4, { vol: 0.025 });
      if (found.every(Boolean)) { vp.animate([{ boxShadow: "0 0 0 0 #E6C88F00" }, { boxShadow: "0 0 40px 6px #E6C88F88" }], { duration: 1200, fill: "forwards" }); c.later(function () {
        var btns = [];
        if (cfg.scenes.length > 1) { var another = el("button", { class: "soft", text: cfg.anotherLabel || "Another room" }); another.addEventListener("click", function () { var o = document.querySelector(".end"); if (o) o.remove(); level++; c.restart(); }); btns.push(another); }
        c.finish({ buttons: btns, message: scene.endMessage || cfg.endMessage });
      }, 1500); }
    }
    var iv = setInterval(function () { if (!found.every(Boolean) && Date.now() - lastFind > cfg.hintAfterSeconds * 1000) hintBtn.classList.remove("hidden"); }, 1000);
    hintBtn.addEventListener("click", function () {
      var i = found.indexOf(false); if (i < 0) return; var o = scene.objects[i], r = vp.getBoundingClientRect(), unit = r.width / VW * z;
      var rad = cfg.hintRadius / unit, ang = Math.random() * Math.PI * 2, off = rad * 0.4;
      var g = mark("circle", { class: "hint-glow", cx: o.x / 100 * VW + Math.cos(ang) * off, cy: o.y / 100 * VH + Math.sin(ang) * off, r: rad });
      g.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 3000, fill: "forwards" });
      setTimeout(function () { g.remove(); }, 3100); lastFind = Date.now(); hintBtn.classList.add("hidden");
    });
    c.onCleanup(function () { clearInterval(iv); });
  }
});
})();
