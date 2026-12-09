"use strict";

const STORAGE_KEY = "inka-governance-grupo10-v1";

let projectData = null;

async function loadProject() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
        try {
            projectData = JSON.parse(saved);
            return projectData;
        } catch (error) {
            console.warn("Datos locales invalidos.");
        }
    }

    const response = await fetch(
        "data/proyecto-grupo10.json",
        { cache: "no-store" }
    );

    if (!response.ok) {
        throw new Error("No fue posible cargar los datos.");
    }

    projectData = await response.json();
    saveProject();

    return projectData;
}

function saveProject() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(projectData)
    );
}

function getProject() {
    return projectData;
}

function exportProject() {
    const blob = new Blob(
        [JSON.stringify(projectData, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "proyecto-grupo10.json";

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
