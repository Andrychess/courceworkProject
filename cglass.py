import os
import sys
from datetime import datetime
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_PARAGRAPH_ALIGNMENT


output_file_1 = 'GLASS-li.docx'
class ServerListingCreator:

    def __init__(self, root_folder='GLASS', output_file = output_file_1):
        self.root_folder = root_folder
        self.output_file = output_file
        self.exclude_dirs = {'__pycache__', '.git', '.idea', '.vscode', 'venv', 'env', 'node_modules'}
        self.exclude_files = {'.pyc', '.pyo', '.pyd', '.so', '.dll', '.exe', '.log', '.tmp', '.cache', '.db', '.sqlite', '.js', 
                              'package-lock.json'}
        self.doc = None
        
    def should_include_file(self, filepath):
        """Определяет, нужно ли включать файл в листинг"""
        filename = os.path.basename(filepath)
        
        # Исключаем файлы с определенными расширениями
        if any(filename.endswith(ext) for ext in self.exclude_files):
            return False
            
        # Исключаем скрытые файлы
        if filename.startswith('.'):
            return False
            
        return True
        
    def read_file_content(self, filepath):
        """Читает содержимое файла с правильной кодировкой"""
        encodings = ['utf-8', 'cp1251', 'latin-1', 'iso-8859-1']
        
        for encoding in encodings:
            try:
                with open(filepath, 'r', encoding=encoding) as f:
                    return f.read()
            except UnicodeDecodeError:
                continue
            except Exception:
                continue
                
        # Если не удалось прочитать текстовым способом, возвращаем бинарный вид
        try:
            with open(filepath, 'rb') as f:
                return f"[Бинарный файл, размер: {os.path.getsize(filepath)} байт]"
        except:
            return f"[Не удалось прочитать файл: {filepath}]"
    
    def add_file_section(self, filepath, rel_path):
        """Добавляет секцию с файлом в документ"""
        # Пустой абзац сверху
        self.doc.add_paragraph()
        
        # Название файла - Times New Roman 14, жирный
        title_para = self.doc.add_paragraph()
        title_run = title_para.add_run(f"📄 {rel_path}")
        title_run.font.name = 'Times New Roman'
        title_run.font.size = Pt(14)
        title_run.bold = True
        
        # Читаем содержимое файла
        content = self.read_file_content(filepath)
        
        # Код файла - Consolas 10
        code_para = self.doc.add_paragraph()
        code_run = code_para.add_run(content)
        code_run.font.name = 'Consolas'
        code_run.font.size = Pt(10)
        
        # Статистика по файлу - Times New Roman 10, курсив
        stats_para = self.doc.add_paragraph()
        stats_run = stats_para.add_run(f"[Строк: {content.count(chr(10)) + 1} | Размер: {os.path.getsize(filepath)} байт]")
        stats_run.font.name = 'Times New Roman'
        stats_run.font.size = Pt(10)
        stats_run.italic = True
        
        # Пустой абзац снизу
        self.doc.add_paragraph()
        
        return content.count(chr(10)) + 1
    
    def add_folder_section(self, folder_path, rel_path):
        """Добавляет секцию с папкой в документ"""
        # Пустой абзац сверху
        self.doc.add_paragraph()
        
        # Название папки - Times New Roman 14, жирный
        title_para = self.doc.add_paragraph()
        title_run = title_para.add_run(f"📁 {rel_path}")
        title_run.font.name = 'Times New Roman'
        title_run.font.size = Pt(14)
        title_run.bold = True
        
        # Описание папки - Times New Roman 12
        desc_para = self.doc.add_paragraph()
        desc_run = desc_para.add_run(f"Папка содержит файлы проекта")
        desc_run.font.name = 'Times New Roman'
        desc_run.font.size = Pt(12)
        
        # Пустой абзац снизу
        self.doc.add_paragraph()
    
    def create_document(self):
        """Создает документ с листингом"""
        print(f"Создание листинга для папки: {self.root_folder}")
        
        # Создаем новый документ
        self.doc = Document()
        
        # Устанавливаем поля страницы
        section = self.doc.sections[0]
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        
        # Добавляем заголовок - Times New Roman 16, жирный, по центру
        title = self.doc.add_heading('ЛИСТИНГ ПРОЕКТА SERVER', 0)
        title.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
        title_run = title.runs[0]
        title_run.font.name = 'Times New Roman'
        title_run.font.size = Pt(16)
        title_run.bold = True
        
        # Добавляем дату создания - Times New Roman 12, курсив
        date_para = self.doc.add_paragraph()
        date_para.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
        date_run = date_para.add_run(f"Создано: {datetime.now().strftime('%d.%m.%Y %H:%M:%S')}")
        date_run.font.name = 'Times New Roman'
        date_run.font.size = Pt(12)
        date_run.italic = True
        
        # Добавляем разделитель
        self.doc.add_paragraph("=" * 80)
        
        # Проверяем существование папки
        if not os.path.exists(self.root_folder):
            error_para = self.doc.add_paragraph()
            error_run = error_para.add_run(f"ОШИБКА: Папка '{self.root_folder}' не найдена!")
            error_run.font.name = 'Times New Roman'
            error_run.font.size = Pt(14)
            error_run.bold = True
            error_run.font.color.rgb = (255, 0, 0)  # Красный цвет
            return 0, 0
        
        # Собираем все файлы и папки
        all_items = []
        total_files = 0
        total_lines = 0
        
        for root, dirs, files in os.walk(self.root_folder):
            # Фильтруем исключенные папки
            dirs[:] = [d for d in dirs if d not in self.exclude_dirs]
            
            # Получаем относительный путь
            rel_root = os.path.relpath(root, self.root_folder)
            
            # Добавляем текущую папку (кроме корневой)
            if rel_root != '.':
                all_items.append(('folder', root, rel_root))
            
            # Добавляем файлы
            for file in files:
                if self.should_include_file(file):
                    filepath = os.path.join(root, file)
                    rel_path = os.path.join(rel_root, file) if rel_root != '.' else file
                    all_items.append(('file', filepath, rel_path))
        
        # Сортируем: сначала папки, потом файлы
        all_items.sort(key=lambda x: (x[0] != 'folder', x[2].lower()))
        
        # Обрабатываем все элементы
        for item_type, full_path, rel_path in all_items:
            if item_type == 'folder':
                self.add_folder_section(full_path, rel_path)
            else:
                lines = self.add_file_section(full_path, rel_path)
                total_files += 1
                total_lines += lines
        
        # Добавляем итоговую статистику
        self.doc.add_paragraph("=" * 80)
        
        stats_para = self.doc.add_paragraph()
        stats_para.alignment = WD_PARAGRAPH_ALIGNMENT.CENTER
        stats_run = stats_para.add_run(f"ИТОГО: {total_files} файлов, {total_lines} строк кода")
        stats_run.font.name = 'Times New Roman'
        stats_run.font.size = Pt(14)
        stats_run.bold = True
        
        # Сохраняем документ
        self.doc.save(self.output_file)
        
        print(f"Листинг сохранен в: {self.output_file}")
        print(f"Обработано файлов: {total_files}")
        print(f"Всего строк кода: {total_lines}")
        
        return total_files, total_lines

def main():
    # Проверяем наличие необходимой библиотеки
    try:
        from docx import Document
    except ImportError:
        print("ОШИБКА: Не установлена библиотека python-docx")
        print("Установите её командой: pip install python-docx")
        sys.exit(1)
    
    # Создаем листинг
    creator = ServerListingCreator(
        root_folder='GLASS',
        output_file = output_file_1
    )
    
    files, lines = creator.create_document()
    
    if files > 0:
        print("\n✓ Листинг успешно создан!")
        print("✓ Все названия файлов: Times New Roman 14")
        print("✓ Весь код файлов: Consolas 10")
    else:
        print("\n⚠ Листинг создан, но файлов не найдено")
        print("Проверьте, что папка 'server' существует в текущей директории")

if __name__ == '__main__':
    main()