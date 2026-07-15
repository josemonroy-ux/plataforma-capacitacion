import sqlite3

conn = sqlite3.connect('capacitacion.db')
cursor = conn.cursor()

cursor.execute('PRAGMA table_info(courses)')
columns = [col[1] for col in cursor.fetchall()]

if 'course_type' not in columns:
    cursor.execute("ALTER TABLE courses ADD COLUMN course_type TEXT DEFAULT 'curso'")
    conn.commit()
    print('Columna course_type agregada exitosamente')
else:
    print('La columna course_type ya existe')

conn.close()
