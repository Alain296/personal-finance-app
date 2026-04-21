export function createTextField(labelText, id, type = "text") {
    const wrapper = document.createElement("label");
    wrapper.textContent = labelText;
    const input = document.createElement("input");
    input.id = id;
    input.type = type;
    wrapper.appendChild(input);
    return { wrapper, input };
}
export function createNumberField(labelText, id) {
    return createTextField(labelText, id, "number");
}
export function createSelectField(labelText, id, options) {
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
export function createModalFormField(className, text) {
    const el = document.createElement("p");
    el.className = className;
    el.textContent = text;
    return el;
}
