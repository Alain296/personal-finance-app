export function createTextField(labelText: string, id: string, type = "text"): { wrapper: HTMLLabelElement; input: HTMLInputElement } {
  const wrapper = document.createElement("label");
  wrapper.textContent = labelText;
  const input = document.createElement("input");
  input.id = id;
  input.type = type;
  wrapper.appendChild(input);
  return { wrapper, input };
}

export function createNumberField(labelText: string, id: string): { wrapper: HTMLLabelElement; input: HTMLInputElement } {
  return createTextField(labelText, id, "number");
}

export function createSelectField(labelText: string, id: string, options: string[]): { wrapper: HTMLLabelElement; select: HTMLSelectElement } {
  const wrapper = document.createElement("label");
  wrapper.textContent = labelText;
  const select = document.createElement("select");
  select.id = id;
  options.forEach((option) => {
    const el = document.createElement("option");
    el.value = option;
    el.textContent = option;
    select.appendChild(el);
  });
  wrapper.appendChild(select);
  return { wrapper, select };
}

export function createModalFormField(className: string, text: string): HTMLParagraphElement {
  const el = document.createElement("p");
  el.className = className;
  el.textContent = text;
  return el;
}
