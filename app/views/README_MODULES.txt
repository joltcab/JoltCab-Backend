ÍNDICE DE MÓDULOS CONSOLIDADOS
================================

Este directorio contiene los siguientes módulos del Admin Dashboard de JoltCab:

PRIORIDAD ALTA:
---------------
1. admin_dashboard_complete.txt
   - Dashboard principal con estadísticas
   - Lista de proveedores
   - Lista de solicitudes/viajes
   - Configuraciones del sistema

2. 1_provider_management_complete.txt
   - Gestión de proveedores/drivers
   - Edición de perfiles
   - Vehículos
   - Documentos
   - Historial de referidos

3. 2_city_country_management_complete.txt
   - Gestión de ciudades
   - Gestión de países
   - Formularios de alta

4. 3_service_types_complete.txt
   - Tipos de servicio
   - Configuración por ciudad
   - Detalles de tipos

PRIORIDAD MEDIA:
----------------
5. 5_promo_codes_complete.txt
   - Códigos promocionales
   - Edición de promociones
   - Historial de uso

6. 6_payment_settings_complete.txt
   - Configuración de pagos
   - Historial de transacciones
   - Gestión de wallets

7. 7_email_sms_templates_complete.txt
   - Plantillas de email
   - Plantillas de SMS
   - Notificaciones masivas
   - Configuración de notificaciones

CÓMO USAR ESTOS ARCHIVOS:
--------------------------
1. Cada archivo contiene múltiples archivos HTML consolidados
2. Los archivos están separados por líneas de 80 "=" con el nombre del archivo
3. Puedes copiar y pegar el contenido directamente a base44
4. Si el archivo es muy grande (>2000 líneas), divídelo en partes

COMANDOS ÚTILES:
----------------
# Ver número de líneas de un archivo:
wc -l nombre_archivo.txt

# Ver las primeras 2000 líneas:
head -n 2000 nombre_archivo.txt

# Dividir en partes de 1000 líneas:
split -l 1000 nombre_archivo.txt parte_

