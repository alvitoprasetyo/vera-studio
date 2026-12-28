-- Nama dan deskripsi lama tidak cocok dengan fotonya. Pesanan lama tetap memakai nama saat dibeli.
update public.products
set name = 'Celana Jogger Saku Tempel', description = 'Celana jogger berpinggang elastis dengan saku tempel berpenutup dan ujung kaki berkaret.'
where name = 'Celana Pleated Wide Oatmeal';
