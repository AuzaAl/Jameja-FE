import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ImageUploadDropzone, validateImageFile } from "./image-upload-dropzone";

describe("ImageUploadDropzone", () => {
  it("validates supported mime types and max file size", () => {
    const validFile = new File(["img"], "banner.png", { type: "image/png" });
    const pdfFile = new File(["doc"], "doc.pdf", { type: "application/pdf" });
    const hugeFile = new File([new Uint8Array(6 * 1024 * 1024)], "big.jpg", {
      type: "image/jpeg",
    });

    expect(validateImageFile(validFile)).toBeNull();
    expect(validateImageFile(pdfFile)).toMatch(/JPG, PNG, atau WEBP/i);
    expect(validateImageFile(hugeFile)).toMatch(/5 MB/i);
  });

  it("renders striped empty state with upload text and faint helper spec", () => {
    render(<ImageUploadDropzone previewUrl={null} onFileSelect={vi.fn()} onRemove={vi.fn()} />);

    expect(screen.getByText("Unggah gambar")).toBeInTheDocument();
    expect(screen.getByText("JPG, PNG, WEBP (maks. 5 MB)")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hapus gambar" })).not.toBeInTheDocument();
  });

  it("shows full preview and calls onRemove when X is clicked", () => {
    const onRemove = vi.fn();
    render(
      <ImageUploadDropzone
        previewUrl="https://example.com/banner.jpg"
        onFileSelect={vi.fn()}
        onRemove={onRemove}
      />,
    );

    const img = screen.getByAltText("Pratinjau gambar yang diunggah");
    expect(img).toHaveAttribute("src", "https://example.com/banner.jpg");

    fireEvent.click(screen.getByRole("button", { name: "Hapus gambar" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("rejects invalid file types inline without calling onFileSelect", () => {
    const onFileSelect = vi.fn();
    const { container } = render(
      <ImageUploadDropzone previewUrl={null} onFileSelect={onFileSelect} onRemove={vi.fn()} />,
    );

    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const invalidFile = new File(["nope"], "notes.txt", { type: "text/plain" });
    fireEvent.change(input, { target: { files: [invalidFile] } });

    expect(onFileSelect).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/JPG, PNG, atau WEBP/i);
  });
});
