export function openModal(config) {
    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.addEventListener("click", (event) => {
        if (event.target === overlay)
            closeModal(overlay);
    });
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.addEventListener("click", (event) => event.stopPropagation());
    const header = document.createElement("div");
    header.className = "modal-header";
    header.innerHTML = `<h3>${config.title}</h3>`;
    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "icon-btn";
    closeButton.textContent = "X";
    closeButton.addEventListener("click", () => closeModal(overlay));
    header.append(closeButton);
    modal.append(header, config.content);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    return overlay;
}
export function closeModal(overlay) {
    overlay.remove();
}
