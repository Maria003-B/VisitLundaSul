"use client";

import {
  gallerySubmissionCategories,
  gallerySubmissionCoverBases,
  type GallerySubmissionCategory,
  type GallerySubmissionFormat,
} from "@/app/lib/submissions";
import { isSubmissionResponse } from "@/app/lib/submission-response";
import { officialMunicipalityNames } from "@/data/official-municipalities";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { X } from "lucide-react";

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm"];
const IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
const VIDEO_ACCEPT = ".mp4,.webm,video/mp4,video/webm";

type FieldName =
  | "title"
  | "category"
  | "format"
  | "municipality"
  | "media"
  | "caption"
  | "credit"
  | "publicationConsent";

type FieldErrors = Partial<Record<FieldName, string>>;

type CompressedImage = {
  name: string;
  type: string;
  size: number;
  originalSize: number;
  dataUrl: string;
};

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Não foi possível ler o ficheiro selecionado."));
    };
    reader.onerror = () => reject(new Error("Não foi possível ler o ficheiro selecionado."));
    reader.readAsDataURL(blob);
  });
}

async function compressImage(file: File): Promise<CompressedImage> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / image.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  try {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Não foi possível preparar a compressão da imagem.");

    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error("Não foi possível comprimir a imagem."));
        },
        "image/webp",
        0.8,
      );
    });
    if (!ACCEPTED_IMAGE_TYPES.includes(blob.type)) {
      throw new Error("O navegador não conseguiu comprimir a imagem num formato aceite.");
    }
    if (blob.size > MAX_IMAGE_SIZE) {
      throw new Error("A imagem continua acima de 10 MB após a compressão.");
    }

    const baseName = file.name.replace(/\.[^.]+$/, "");
    const extension = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
    return {
      name: `${baseName}.${extension}`,
      type: blob.type,
      size: blob.size,
      originalSize: file.size,
      dataUrl: await readAsDataUrl(blob),
    };
  } finally {
    image.close();
  }
}

function getSubmissionError(code?: string) {
  switch (code) {
    case "RECEIVER_NOT_CONFIGURED":
      return "O serviço de submissões não está configurado. Tente novamente mais tarde.";
    case "RECEIVER_UNAVAILABLE":
    case "RECEIVER_REJECTED":
    case "RECEIVER_UNCONFIRMED":
      return "Não foi possível confirmar a submissão. Tente novamente mais tarde.";
    case "TOO_LARGE":
      return "O ficheiro é demasiado grande para ser enviado.";
    case "RATE_LIMITED":
      return "Foram recebidas demasiadas submissões. Aguarde um pouco e tente novamente.";
    default:
      return "Não foi possível enviar a submissão. Verifique os dados e tente novamente.";
  }
}

export function GallerySubmissionDialog({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GallerySubmissionCategory>("nature");
  const [format, setFormat] = useState<GallerySubmissionFormat>("photo");
  const [municipality, setMunicipality] = useState("Saurimo");
  const [file, setFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [coverBase, setCoverBase] = useState(gallerySubmissionCoverBases[0]?.value ?? "");
  const [caption, setCaption] = useState("");
  const [credit, setCredit] = useState("");
  const [publicationConsent, setPublicationConsent] = useState(false);
  const [approveImmediately, setApproveImmediately] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    titleRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = backdropRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  function setFieldError(field: FieldName, message: string) {
    setErrors((current) => ({ ...current, [field]: message }));
  }

  function clearFieldError(field: FieldName) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function validate() {
    const nextErrors: FieldErrors = {};
    if (!title.trim()) nextErrors.title = "Indique o título do conteúdo.";
    if (!category) nextErrors.category = "Selecione uma categoria.";
    if (!format) nextErrors.format = "Selecione o formato do conteúdo.";
    if (!caption.trim()) nextErrors.caption = "Escreva uma legenda descritiva.";
    if (!publicationConsent) {
      nextErrors.publicationConsent = "Confirme os direitos de utilização para continuar.";
    }

    if (!file && !externalUrl.trim()) {
      nextErrors.media = "Escolha um ficheiro ou indique um URL externo.";
    } else if (externalUrl.trim()) {
      try {
        const url = new URL(externalUrl.trim());
        if (
          (url.protocol !== "http:" && url.protocol !== "https:") ||
          url.username ||
          url.password
        ) {
          nextErrors.media = "Indique um URL válido com protocolo http ou https.";
        }
      } catch {
        nextErrors.media = "Indique um URL válido com protocolo http ou https.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0] ?? null;
    setFile(selected);
    setSubmitError("");
    if (!selected) return;

    const acceptedTypes = format === "photo" ? ACCEPTED_IMAGE_TYPES : ACCEPTED_VIDEO_TYPES;
    const maxSize = format === "photo" ? MAX_IMAGE_SIZE : MAX_VIDEO_SIZE;
    const typeLabel = format === "photo" ? "JPEG, PNG ou WebP" : "MP4 ou WebM";
    if (!acceptedTypes.includes(selected.type)) {
      setFieldError("media", `O ficheiro deve estar no formato ${typeLabel}.`);
    } else if (selected.size > maxSize) {
      setFieldError(
        "media",
        `O ficheiro excede o limite de ${format === "photo" ? "10 MB" : "50 MB"}.`,
      );
    } else {
      clearFieldError("media");
    }
  }

  function handleFormatChange(nextFormat: GallerySubmissionFormat) {
    setFormat(nextFormat);
    setFile(null);
    clearFieldError("media");
    setSubmitError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      let preparedFile: CompressedImage | null = null;
      if (file) {
        const acceptedTypes = format === "photo" ? ACCEPTED_IMAGE_TYPES : ACCEPTED_VIDEO_TYPES;
        const maxSize = format === "photo" ? MAX_IMAGE_SIZE : MAX_VIDEO_SIZE;
        if (!acceptedTypes.includes(file.type)) {
          setFieldError(
            "media",
            `O ficheiro deve estar no formato ${format === "photo" ? "JPEG, PNG ou WebP" : "MP4 ou WebM"}.`,
          );
          return;
        }
        if (file.size > maxSize) {
          setFieldError(
            "media",
            `O ficheiro excede o limite de ${format === "photo" ? "10 MB" : "50 MB"}.`,
          );
          return;
        }
        preparedFile =
          format === "photo"
            ? await compressImage(file)
            : {
                name: file.name,
                type: file.type,
                size: file.size,
                originalSize: file.size,
                dataUrl: await readAsDataUrl(file),
              };
      }

      const response = await fetch("/api/galeria/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "gallery",
          title: title.trim(),
          category,
          format,
          municipality,
          file: preparedFile,
          externalUrl: externalUrl.trim(),
          coverBase,
          caption: caption.trim(),
          credit: credit.trim(),
          publicationConsent,
          approveImmediately,
        }),
      });

      let result: unknown = null;
      try {
        result = await response.json();
      } catch {
        setSubmitError("O serviço respondeu com um resultado inválido. Tente novamente.");
        return;
      }
      if (!response.ok || !isSubmissionResponse(result) || !result.ok) {
        setSubmitError(
          getSubmissionError(isSubmissionResponse(result) ? result.code : undefined),
        );
        return;
      }
      onSuccess();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Não foi possível preparar o ficheiro para envio.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const currentAccept = format === "photo" ? IMAGE_ACCEPT : VIDEO_ACCEPT;
  const currentMaximum = format === "photo" ? "10 MB" : "50 MB";

  return (
    <div
      ref={backdropRef}
      className="gallery-submission-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="gallery-submission-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gallery-submission-title"
        aria-describedby="gallery-submission-description"
      >
        <header className="gallery-submission-header">
          <div>
            <h2 id="gallery-submission-title">Submeter Imagem ou Vídeo para a Galeria VisitLundaSul</h2>
            <p id="gallery-submission-description">
              As imagens e os vídeos submetidos são revistos antes da publicação, incluindo os créditos e os direitos de utilização.
            </p>
          </div>
          <button
            ref={closeRef}
            className="gallery-submission-close"
            type="button"
            aria-label="Fechar formulário"
            onClick={onClose}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <form className="gallery-submission-form" onSubmit={handleSubmit} noValidate>
          <div className="gallery-submission-fields">
            <label className="gallery-submission-field">
              <span>Título <b aria-hidden="true">*</b></span>
              <input
                ref={titleRef}
                id="gallery-submission-title-input"
                name="title"
                value={title}
                maxLength={180}
                placeholder="Ex.: Amanhecer no Rio Chiumbe"
                aria-required="true"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "gallery-error-title" : undefined}
                onChange={(event) => {
                  setTitle(event.target.value);
                  clearFieldError("title");
                }}
              />
              {errors.title && <small id="gallery-error-title" className="gallery-submission-error">{errors.title}</small>}
            </label>

            <label className="gallery-submission-field">
              <span>Categoria <b aria-hidden="true">*</b></span>
              <select
                id="gallery-submission-category"
                name="category"
                value={category}
                aria-required="true"
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? "gallery-error-category" : undefined}
                onChange={(event) => {
                  setCategory(event.target.value as GallerySubmissionCategory);
                  clearFieldError("category");
                }}
              >
                {gallerySubmissionCategories.map((entry) => (
                  <option value={entry.value} key={entry.value}>{entry.label}</option>
                ))}
              </select>
              {errors.category && <small id="gallery-error-category" className="gallery-submission-error">{errors.category}</small>}
            </label>

            <label className="gallery-submission-field">
              <span>Formato <b aria-hidden="true">*</b></span>
              <select
                id="gallery-submission-format"
                name="format"
                value={format}
                aria-required="true"
                aria-invalid={Boolean(errors.format)}
                aria-describedby={errors.format ? "gallery-error-format" : undefined}
                onChange={(event) => handleFormatChange(event.target.value as GallerySubmissionFormat)}
              >
                <option value="photo">Fotografia / Imagem</option>
                <option value="video">Vídeo</option>
              </select>
              {errors.format && <small id="gallery-error-format" className="gallery-submission-error">{errors.format}</small>}
            </label>

            <label className="gallery-submission-field">
              <span>Município</span>
              <select
                id="gallery-submission-municipality"
                name="municipality"
                value={municipality}
                onChange={(event) => setMunicipality(event.target.value)}
              >
                {officialMunicipalityNames.names.map((name) => (
                  <option value={name} key={name}>{name}</option>
                ))}
              </select>
            </label>

            <div className="gallery-submission-field">
              <span id="gallery-file-label">Carregar Ficheiro do Dispositivo</span>
              <div className="gallery-submission-file">
                <input
                  id="gallery-submission-file"
                  name="file"
                  type="file"
                  accept={currentAccept}
                  aria-labelledby="gallery-file-label"
                  aria-describedby={errors.media ? "gallery-error-media" : undefined}
                  aria-invalid={Boolean(errors.media)}
                  tabIndex={-1}
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById("gallery-submission-file")?.click()}
                >
                  Escolher ficheiro
                </button>
                <span>{file?.name ?? "Nenhum ficheiro selecionado"}</span>
                <small>Máximo {currentMaximum}</small>
              </div>
              {errors.media && <small id="gallery-error-media" className="gallery-submission-error">{errors.media}</small>}
            </div>

            <div className="gallery-submission-field">
              <label htmlFor="gallery-submission-url">Ou URL Externo / Capa Base</label>
              <div className="gallery-submission-url-cover">
                <input
                  id="gallery-submission-url"
                  name="externalUrl"
                  type="url"
                  value={externalUrl}
                  placeholder="https://.../imagem.jpg"
                  aria-invalid={Boolean(errors.media)}
                  aria-describedby={errors.media ? "gallery-error-media" : undefined}
                  onChange={(event) => {
                    setExternalUrl(event.target.value);
                    setSubmitError("");
                    if (event.target.value.trim() || file) clearFieldError("media");
                  }}
                />
                <label className="gallery-submission-cover-label" htmlFor="gallery-submission-cover">
                  <span>Capa base</span>
                  <select
                    id="gallery-submission-cover"
                    name="coverBase"
                    value={coverBase}
                    onChange={(event) => setCoverBase(event.target.value)}
                  >
                    {gallerySubmissionCoverBases.map((cover) => (
                      <option value={cover.value} key={cover.value}>{cover.label}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <label className="gallery-submission-field">
              <span>Legenda Descritiva <b aria-hidden="true">*</b></span>
              <textarea
                id="gallery-submission-caption"
                name="caption"
                value={caption}
                maxLength={5000}
                placeholder="Contexto do local, tradição, projecto ou produto retratado..."
                aria-required="true"
                aria-invalid={Boolean(errors.caption)}
                aria-describedby={errors.caption ? "gallery-error-caption" : undefined}
                onChange={(event) => {
                  setCaption(event.target.value);
                  clearFieldError("caption");
                }}
              />
              {errors.caption && <small id="gallery-error-caption" className="gallery-submission-error">{errors.caption}</small>}
            </label>

            <label className="gallery-submission-field">
              <span>Créditos / Autor</span>
              <input
                id="gallery-submission-credit"
                name="credit"
                value={credit}
                maxLength={200}
                placeholder="Nome do fotógrafo ou entidade"
                onChange={(event) => setCredit(event.target.value)}
              />
            </label>

            <label className="gallery-submission-consent">
              <input
                type="checkbox"
                checked={publicationConsent}
                aria-required="true"
                aria-invalid={Boolean(errors.publicationConsent)}
                aria-describedby={errors.publicationConsent ? "gallery-error-publication-consent" : undefined}
                onChange={(event) => {
                  setPublicationConsent(event.target.checked);
                  clearFieldError("publicationConsent");
                }}
              />
              <span>
                Declaro que disponho dos direitos ou autorização necessários e autorizo a publicação deste conteúdo na Galeria VisitLundaSul.
                {errors.publicationConsent && (
                  <small id="gallery-error-publication-consent" className="gallery-submission-error gallery-submission-consent-error">
                    {errors.publicationConsent}
                  </small>
                )}
              </span>
            </label>
            <label className="gallery-submission-consent">
              <input
                type="checkbox"
                checked={approveImmediately}
                onChange={(event) => setApproveImmediately(event.target.checked)}
              />
              <span>Aprovar o conteúdo logo após o carregamento.</span>
            </label>
          </div>

          {submitError && <p className="gallery-submission-error gallery-submission-submit-error" role="alert">{submitError}</p>}

          <footer className="gallery-submission-footer">
            <p>Os conteúdos carregados ficam guardados em revisão até serem aprovados.</p>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "A carregar..." : "Carregar para a Galeria"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
