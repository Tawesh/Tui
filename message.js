class Tui {
  static init(options = {}) {
    Tui.defaults = { ...Tui.defaults, ...options };
  }

  static success(content, options = {}) {
    return Tui.show("success", content, options);
  }

  static error(content, options = {}) {
    return Tui.show("error", content, options);
  }

  static warning(content, options = {}) {
    return Tui.show("warning", content, options);
  }

  static info(content, options = {}) {
    return Tui.show("info", content, options);
  }

  static loading(content, options = {}) {
    return Tui.show("loading", content, options);
  }

  static dialog(options = {}) {
    const config = { ...Tui.dialogDefaults, ...options };
    if (Tui.dialogCurrent) {
      Tui.dialogCurrent.close(true);
    }
    const instance = new TuiDialog(config);
    Tui.dialogCurrent = instance;
    instance.open();
    return instance;
  }

  static show(type, content, options = {}) {
    if (Tui.current) {
      Tui.current.destroy(true);
    }

    const config = { ...Tui.defaults, ...options };
    if (type === "loading" && typeof options.duration === "undefined") {
      config.duration = 0;
    }
    const instance = new Tui(type, content, config);
    Tui.current = instance;
    instance.open();
    return instance;
  }

  constructor(type, content, options) {
    this.type = type;
    this.content = content;
    this.options = options;
    this.timer = null;
    this.container = null;
    this.element = null;
    this.isClosing = false;
  }

  open() {
    this.build();
    document.body.appendChild(this.container);

    const raf = window.requestAnimationFrame || function (cb) {
      return window.setTimeout(cb, 16);
    };

    raf(() => {
      this.element.classList.add("Tui-message--visible");
    });

    if (this.options.duration > 0) {
      this.timer = window.setTimeout(() => {
        this.close();
      }, this.options.duration);
    }
  }

  build() {
    const container = document.createElement("div");
    container.className = `Tui-message-container Tui-message-container--${this.options.position}`;

    const message = document.createElement("div");
    message.className = `Tui-message Tui-message--${this.type}`;
    message.setAttribute("role", this.type === "error" ? "alert" : "status");
    message.setAttribute("aria-live", this.type === "error" ? "assertive" : "polite");

    if (this.options.backgroundColor) {
      message.style.setProperty("--Tui-message-bg", this.options.backgroundColor);
    }

    if (this.options.textColor) {
      message.style.setProperty("--Tui-message-text", this.options.textColor);
    }

    if (this.type === "loading") {
      const spinner = document.createElement("span");
      spinner.className = "Tui-message__spinner";
      message.appendChild(spinner);
    } else {
      const icon = document.createElement("span");
      icon.className = "Tui-message__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = Tui.getIcon(this.type);
      message.appendChild(icon);
    }

    const content = document.createElement("div");
    content.className = "Tui-message__content";
    content.innerHTML = this.content;
    message.appendChild(content);

    const close = document.createElement("button");
    close.className = "Tui-message__close";
    close.type = "button";
    close.setAttribute("aria-label", "关闭");
    close.innerHTML = Tui.getCloseIcon();
    close.addEventListener("click", () => this.close());
    message.appendChild(close);

    // 时长线：把 duration 真实画成一条倒计时，仅在会自动关闭时出现
    const duration = Number(this.options.duration);
    if (this.type !== "loading" && duration > 0) {
      message.style.setProperty("--tui-duration", `${duration}ms`);
      const timer = document.createElement("span");
      timer.className = "Tui-message__timer";
      timer.setAttribute("aria-hidden", "true");
      message.appendChild(timer);
    }

    container.appendChild(message);

    this.container = container;
    this.element = message;
  }

  close() {
    if (this.isClosing) {
      return;
    }
    this.isClosing = true;

    if (this.timer) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }

    this.element.classList.add("Tui-message--hidden");
    this.element.classList.remove("Tui-message--visible");

    const remove = () => this.destroy();
    this.element.addEventListener("transitionend", remove, { once: true });
    window.setTimeout(remove, 300);
  }

  destroy(immediate = false) {
    if (immediate) {
      if (this.container && this.container.parentNode) {
        this.container.parentNode.removeChild(this.container);
      }
      if (Tui.current === this) {
        Tui.current = null;
      }
      return;
    }
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    if (Tui.current === this) {
      Tui.current = null;
    }
  }

  // 关闭图标：细线叉。之前用 &times; 字符，字形在字体框里本身不居中（实测偏上
  // 0.5px），改用 SVG 才能几何精确居中。stroke 范围 4~12 在 16 视框内正中心。
  static getCloseIcon() {
    return `
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"
           stroke-linecap="round" aria-hidden="true">
        <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
      </svg>
    `;
  }

  static getIcon(type) {
    // 实心几何图标：四种类型形状各不相同，靠轮廓而非颜色区分
    const icons = {
      success: `
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M6.53 11.6 3 8.07l1.06-1.06 2.47 2.47 5.4-5.4L13 5.14z" />
        </svg>
      `,
      error: `
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M4.2 2.8 8 6.6l3.8-3.8 1.4 1.4L9.4 8l3.8 3.8-1.4 1.4L8 9.4l-3.8 3.8-1.4-1.4L6.6 8 2.8 4.2z" />
        </svg>
      `,
      warning: `
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 1.5 15 14H1zM7.25 6v3.5h1.5V6zm0 4.6v1.5h1.5v-1.5z" />
        </svg>
      `,
      info: `
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1m0 1.5A5.5 5.5 0 1 1 8 13.5 5.5 5.5 0 0 1 8 2.5M7.25 7v4.5h1.5V7zm0-2.4v1.5h1.5V4.6z" />
        </svg>
      `
    };

    return icons[type] || icons.info;
  }
}

window.Tui = Tui;

Tui.defaults = {
  duration: 3000,
  position: "top-right",
  backgroundColor: "",
  textColor: ""
};

Tui.current = null;

Tui.dialogDefaults = {
  title: "提示",
  content: "",
  confirmText: "确定",
  cancelText: "取消",
  closeOnMask: true,
  width: "",
  input: null
};

Tui.dialogCurrent = null;

class TuiDialog {
  constructor(options) {
    this.options = options;
    this.mask = null;
    this.panel = null;
    this.input = null;
    this.error = null;
    this.isClosing = false;
  }

  open() {
    this.build();
    document.body.appendChild(this.mask);

    const raf = window.requestAnimationFrame || function (cb) {
      return window.setTimeout(cb, 16);
    };

    raf(() => {
      this.mask.classList.add("Tui-dialog--visible");
    });

    if (this.input && this.options.input && this.options.input.autoFocus !== false) {
      window.setTimeout(() => {
        this.input.focus();
      }, 0);
    }
  }

  build() {
    const mask = document.createElement("div");
    mask.className = "Tui-dialog";

    const panel = document.createElement("div");
    panel.className = "Tui-dialog__panel";
    if (this.options.width) {
      panel.style.width = this.options.width;
    }

    const header = document.createElement("div");
    header.className = "Tui-dialog__header";

    const title = document.createElement("h3");
    title.className = "Tui-dialog__title";
    title.textContent = this.options.title || "提示";

    header.appendChild(title);

    const body = document.createElement("div");
    body.className = "Tui-dialog__body";
    body.innerHTML = this.options.content || "";

    if (this.options.input) {
      const inputOptions = this.options.input;
      const inputWrapper = document.createElement("div");
      inputWrapper.className = "Tui-dialog__input-wrapper";

      const input =
        inputOptions.type === "textarea"
          ? document.createElement("textarea")
          : document.createElement("input");
      input.className = "Tui-dialog__input";
      if (inputOptions.type && inputOptions.type !== "textarea") {
        input.type = inputOptions.type;
      }
      if (typeof inputOptions.value !== "undefined") {
        input.value = inputOptions.value;
      }
      if (inputOptions.placeholder) {
        input.placeholder = inputOptions.placeholder;
      }
      if (inputOptions.name) {
        input.name = inputOptions.name;
      }
      if (typeof inputOptions.maxLength === "number") {
        input.maxLength = inputOptions.maxLength;
      }
      if (inputOptions.rows && input.tagName === "TEXTAREA") {
        input.rows = inputOptions.rows;
      }

      inputWrapper.appendChild(input);
      body.appendChild(inputWrapper);
      const error = document.createElement("div");
      error.className = "Tui-dialog__error";
      body.appendChild(error);
      this.input = input;
      this.error = error;
      input.addEventListener("input", () => {
        this.clearInputError();
      });
    }

    const footer = document.createElement("div");
    footer.className = "Tui-dialog__footer";

    if (this.options.cancelText) {
      const cancel = document.createElement("button");
      cancel.className = "Tui-dialog__btn";
      cancel.type = "button";
      cancel.textContent = this.options.cancelText;
      cancel.addEventListener("click", () => {
        const value = this.input ? this.input.value : undefined;
        if (typeof this.options.onCancel === "function") {
          this.options.onCancel(value);
        }
        this.close();
      });
      footer.appendChild(cancel);
    }

    const confirm = document.createElement("button");
    confirm.className = "Tui-dialog__btn Tui-dialog__btn--primary";
    confirm.type = "button";
    confirm.textContent = this.options.confirmText || "确定";
    confirm.addEventListener("click", () => {
      const value = this.input ? this.input.value : undefined;
      const error = this.getInputError(value);
      if (error) {
        this.showInputError(error);
        return;
      }
      if (typeof this.options.onConfirm === "function") {
        this.options.onConfirm(value);
      }
      this.close();
    });
    footer.appendChild(confirm);

    panel.appendChild(header);
    panel.appendChild(body);
    panel.appendChild(footer);
    mask.appendChild(panel);

    if (this.options.closeOnMask) {
      mask.addEventListener("click", (event) => {
        if (event.target === mask) {
          this.close();
        }
      });
    }

    this.mask = mask;
    this.panel = panel;
  }

  getInputError(value) {
    if (!this.options.input) {
      return "";
    }
    const inputOptions = this.options.input;
    const text = value == null ? "" : String(value);
    if (inputOptions.pattern) {
      const regex =
        inputOptions.pattern instanceof RegExp
          ? inputOptions.pattern
          : new RegExp(inputOptions.pattern);
      if (!regex.test(text)) {
        return inputOptions.errorText || "格式不正确";
      }
    }
    if (typeof inputOptions.validate === "function") {
      const result = inputOptions.validate(text);
      if (result === false) {
        return inputOptions.errorText || "格式不正确";
      }
      if (typeof result === "string" && result) {
        return result;
      }
    }
    return "";
  }

  showInputError(message) {
    if (!this.error || !this.input) {
      return;
    }
    this.error.textContent = message;
    this.error.classList.add("Tui-dialog__error--visible");
    this.input.classList.add("Tui-dialog__input--error");
  }

  clearInputError() {
    if (!this.error || !this.input) {
      return;
    }
    this.error.textContent = "";
    this.error.classList.remove("Tui-dialog__error--visible");
    this.input.classList.remove("Tui-dialog__input--error");
  }

  close(immediate = false) {
    if (this.isClosing) {
      return;
    }
    this.isClosing = true;

    if (immediate) {
      this.destroy();
      return;
    }

    this.mask.classList.remove("Tui-dialog--visible");
    const remove = () => this.destroy();
    this.mask.addEventListener("transitionend", remove, { once: true });
    window.setTimeout(remove, 300);
  }

  destroy() {
    if (this.mask && this.mask.parentNode) {
      this.mask.parentNode.removeChild(this.mask);
    }
    if (Tui.dialogCurrent === this) {
      Tui.dialogCurrent = null;
    }
  }
}
