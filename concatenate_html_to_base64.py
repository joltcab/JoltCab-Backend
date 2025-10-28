#!/usr/bin/env python3
"""
Script para concatenar archivos HTML del admin dashboard y codificarlos en base64.
"""

import os
import base64
import zipfile
from pathlib import Path

# Rutas
VIEWS_DIR = Path("/Users/odgmusic/JoltCab_App/joltcab-backend/app/views")
ARCHIVE_ZIP = VIEWS_DIR / "Archive.zip"
TEMP_EXTRACT_DIR = VIEWS_DIR / "temp_archive_extracted"
OUTPUT_FILE = VIEWS_DIR / "concatenated_html.txt"
OUTPUT_BASE64_FILE = VIEWS_DIR / "concatenated_html_base64.txt"

def extract_archive():
    """Extrae el archivo Archive.zip a un directorio temporal."""
    print(f"Extrayendo {ARCHIVE_ZIP}...")
    
    if not ARCHIVE_ZIP.exists():
        print(f"Error: No se encontró el archivo {ARCHIVE_ZIP}")
        return False
    
    # Crear directorio temporal si no existe
    TEMP_EXTRACT_DIR.mkdir(exist_ok=True)
    
    # Extraer el archivo zip
    with zipfile.ZipFile(ARCHIVE_ZIP, 'r') as zip_ref:
        zip_ref.extractall(TEMP_EXTRACT_DIR)
    
    print(f"Archivos extraídos en: {TEMP_EXTRACT_DIR}")
    return True

def find_html_files(directory):
    """Encuentra todos los archivos HTML en el directorio y subdirectorios."""
    html_files = []
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith('.html'):
                html_files.append(os.path.join(root, file))
    return sorted(html_files)

def concatenate_html_files(html_files):
    """Concatena todos los archivos HTML con separadores."""
    concatenated_content = ""
    
    print(f"\nConcatenando {len(html_files)} archivos HTML...")
    
    for html_file in html_files:
        relative_path = os.path.relpath(html_file, TEMP_EXTRACT_DIR)
        print(f"  - {relative_path}")
        
        # Agregar separador con el nombre del archivo
        separator = f"\n{'='*80}\n"
        separator += f"ARCHIVO: {relative_path}\n"
        separator += f"{'='*80}\n\n"
        
        concatenated_content += separator
        
        # Leer y agregar el contenido del archivo
        try:
            with open(html_file, 'r', encoding='utf-8') as f:
                content = f.read()
                concatenated_content += content
                concatenated_content += "\n\n"
        except Exception as e:
            print(f"    Error leyendo {relative_path}: {e}")
    
    return concatenated_content

def save_concatenated_content(content):
    """Guarda el contenido concatenado en un archivo de texto."""
    print(f"\nGuardando contenido concatenado en: {OUTPUT_FILE}")
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        f.write(content)
    
    file_size = os.path.getsize(OUTPUT_FILE)
    print(f"Tamaño del archivo: {file_size:,} bytes ({file_size / 1024:.2f} KB)")

def encode_to_base64(content):
    """Codifica el contenido en base64."""
    print(f"\nCodificando a base64...")
    content_bytes = content.encode('utf-8')
    base64_encoded = base64.b64encode(content_bytes).decode('utf-8')
    
    # Guardar el contenido en base64
    print(f"Guardando base64 en: {OUTPUT_BASE64_FILE}")
    with open(OUTPUT_BASE64_FILE, 'w', encoding='utf-8') as f:
        f.write(base64_encoded)
    
    file_size = os.path.getsize(OUTPUT_BASE64_FILE)
    print(f"Tamaño del archivo base64: {file_size:,} bytes ({file_size / 1024:.2f} KB)")
    
    return base64_encoded

def cleanup():
    """Limpia el directorio temporal."""
    import shutil
    if TEMP_EXTRACT_DIR.exists():
        print(f"\nLimpiando directorio temporal: {TEMP_EXTRACT_DIR}")
        shutil.rmtree(TEMP_EXTRACT_DIR)

def main():
    """Función principal."""
    print("="*80)
    print("SCRIPT DE CONCATENACIÓN Y CODIFICACIÓN BASE64")
    print("="*80)
    
    try:
        # 1. Extraer el archivo
        if not extract_archive():
            return
        
        # 2. Encontrar todos los archivos HTML
        html_files = find_html_files(TEMP_EXTRACT_DIR)
        
        if not html_files:
            print("\nNo se encontraron archivos HTML en el archivo extraído.")
            return
        
        # 3. Concatenar los archivos
        concatenated_content = concatenate_html_files(html_files)
        
        # 4. Guardar el contenido concatenado
        save_concatenated_content(concatenated_content)
        
        # 5. Codificar a base64
        encode_to_base64(concatenated_content)
        
        print("\n" + "="*80)
        print("PROCESO COMPLETADO EXITOSAMENTE")
        print("="*80)
        print(f"\nArchivos generados:")
        print(f"  1. Texto concatenado: {OUTPUT_FILE}")
        print(f"  2. Base64 codificado: {OUTPUT_BASE64_FILE}")
        
    except Exception as e:
        print(f"\nError durante el proceso: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        # Limpiar archivos temporales
        cleanup()

if __name__ == "__main__":
    main()
