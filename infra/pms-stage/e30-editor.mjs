// Mount only in the isolated Admin TEST realm.
export function createPmsEditor({ api, capability }) {
  return {
    async mount(panel) {
      panel.replaceChildren();
      if (!capability("pms:owner")) return;
      const base = "/api/admin/pms/",
        { properties, settingsByProperty } = await api(base + "config");
      function add(parent, tag, text) {
        const el = document.createElement(tag);
        el.textContent = text;
        parent.append(el);
        return el;
      }
      add(panel, "h2", "Cài đặt → Tích hợp PMS");
      if (!properties.length) {
        add(panel, "p", "Không có quyền quản trị cơ sở TEST.");
        return;
      }
      const label = add(panel, "label", "Cơ sở TEST ");
      const select = add(label, "select", "");
      for (const id of properties)
        add(select, "option", id === "aster" ? "Aster" : "Birch").value = id;
      const view = add(panel, "section", "");
      let generation = 0,
        timer;
      async function load(op, revision, provider) {
        const seq = ++generation,
          id = select.value,
          config = settingsByProperty[id];
        clearTimeout(timer);
        const path = base + "properties/" + id;
        view.replaceChildren();
        add(view, "p", "Đang tải…");
        if (op === "test" || op === "import") {
          const stop = add(view, "button", "Ngắt kết nối");
          stop.type = "button";
          stop.onclick = async () => {
            stop.disabled = true;
            try {
              const latest = await api(path);
              if (seq === generation) await load("stop", latest.revision);
            } catch {
              if (seq === generation) await load();
            }
          };
        }
        try {
          const state = op
            ? await api(path + (op === "save" ? "" : "/" + op), {
                method: op === "save" ? "PUT" : "POST",
                body:
                  op === "save"
                    ? { revision, settings: { provider } }
                    : { revision },
              })
            : await api(path);
          if (seq !== generation) return;
          view.replaceChildren();
          add(view, "h3", config.mode + " · " + state.state);
          add(view, "p", "Chỉ đọc · Đặt phòng, thanh toán, OTA và LIVE tắt");
          const field = add(view, "label", "PMS ");
          const choice = add(field, "select", "");
          add(choice, "option", "Thủ công").value = "manual";
          add(choice, "option", "HotelCare").value = "hotelcare";
          add(choice, "option", "Khác (chưa hỗ trợ)").disabled = true;
          choice.value = state.provider;
          function button(text, fn) {
            const b = add(view, "button", text);
            b.type = "button";
            b.onclick = fn;
            return b;
          }
          button("Lưu", () => load("save", state.revision, choice.value));
          button("Ngắt kết nối", () => load("stop", state.revision));
          const details = add(view, "dl", "");
          details.style.overflowWrap = "anywhere";
          for (const key of [
            "tenantId",
            "clientId",
            "propertyId",
            "endpoint",
            "timezone",
            "currency",
            "scopes",
            "apiRevision",
          ]) {
            add(details, "dt", key);
            add(details, "dd", String(config[key]));
          }
          for (const [kind, map] of [
            ["Hạng phòng", config.rooms],
            ["Biểu giá", config.rates],
          ]) {
            add(view, "h4", kind + " · TEST");
            for (const [local, external] of Object.entries(map))
              add(view, "p", local + " → " + external);
          }
          const actions = [
            button(
              config.mode === "MOCK" ? "Kiểm tra fixture" : "Kiểm tra HTTPS",
              () => load("test", state.revision),
            ),
            button("Nhập catalog và đối chiếu", () =>
              load("import", state.revision),
            ),
          ];
          choice.onchange = () =>
            actions.forEach(
              (b) =>
                (b.disabled =
                  choice.value !== "hotelcare" ||
                  state.provider !== choice.value),
            );
          choice.onchange();
          add(
            view,
            "p",
            "Đồng bộ thành công gần nhất (UTC) · " + (state.lastSync || "—"),
          );
          const c = state.catalog;
          if (c) {
            if (c.source) {
              if (c.expiresAt <= Date.now()) {
                view.replaceChildren();
                add(view, "h3", config.mode + " · STALE");
                button("Tải lại", () => load());
                return;
              }
              add(view, "p", [c.source, c.propertyId, "revision " + c.revision, c.asOf, c.requestId].join(" · "));
            }
            add(
              view,
              "h4",
              (c.imported ? "Đã nhập" : "Đã kiểm tra") +
                " · revision " +
                c.revision +
                " · " +
                c.rooms.join(", ") +
                " / " +
                c.plans.join(", "),
            );
            add(
              view,
              "p",
              "Tồn chung theo ngày và hạng phòng. Không cộng các biểu giá. STOP_SELL luôn chặn bán.",
            );
            const wrap = add(view, "div", "");
            wrap.style.overflowX = "auto";
            const table = add(wrap, "table", "");
            const head = add(table, "tr", "");
            for (const title of [
              "Ngày",
              "Phòng",
              "Gói",
              "Tồn",
              "Trạng thái",
              "Gốc",
              "Phí",
              "Thuế",
              "Tổng VND",
              ...(c.source ? ["UTC", "UTC trang", "Request ID"] : []),
            ])
              add(head, "th", title);
            for (const row of c.rows) {
              const tr = add(table, "tr", "");
              for (const key of [
                "date",
                "roomTypeId",
                "ratePlanId",
                "availableUnits",
                "availabilityStatus",
                "baseAmountVnd",
                "feeAmountVnd",
                "taxAmountVnd",
                "totalAmountVnd",
                ...(c.source ? ["asOf", "pageAsOf", "requestId"] : []),
              ])
                add(tr, "td", String(row[key]));
            }
            timer = setTimeout(
              () => {
                if (view.isConnected) load();
              },
              Math.max(1000, Math.min(300001, c.expiresAt - Date.now() + 1)),
            );
          }
          add(view, "h4", "Nhật ký UTC");
          for (const item of state.journal)
            add(view, "p", [item.at, item.event, item.code].join(" · "));
        } catch {
          if (seq !== generation) return;
          view.replaceChildren();
          add(
            view,
            "p",
            "Không xác minh được trạng thái. Dữ liệu PMS bị khóa.",
          );
          button("Tải lại", () => load());
        }
      }
      select.onchange = () => load();
      await load();
    },
  };
}
