"""Seed sample data for development."""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from products.models import Category, Brand, Product

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed database with sample automobile spare parts data'

    def handle(self, *args, **options):
        if User.objects.filter(username='admin').exists():
            self.stdout.write('Data already seeded. Skipping.')
            return

        admin = User.objects.create_superuser(
            username='admin', email='admin@autoparts.com', password='admin123',
            role=User.Role.ADMIN, first_name='Admin', last_name='User',
        )
        customer = User.objects.create_user(
            username='customer', email='customer@example.com', password='customer123',
            role=User.Role.CUSTOMER, first_name='John', last_name='Doe',
            phone='9876543210', address='123 Main St', city='Mumbai',
            state='Maharashtra', postal_code='400001',
        )

        categories = [
            ('Engine Parts', 'engine-parts', 'Engine components and accessories'),
            ('Brake System', 'brake-system', 'Brake pads, discs, and fluids'),
            ('Filters', 'filters', 'Air, oil, and fuel filters'),
            ('Electrical', 'electrical', 'Batteries, alternators, and wiring'),
            ('Suspension', 'suspension', 'Shocks, struts, and bushings'),
        ]
        cat_objs = {}
        for name, slug, desc in categories:
            cat_objs[slug] = Category.objects.create(name=name, slug=slug, description=desc)

        brands = [
            ('Bosch', 'bosch'), ('Denso', 'denso'), ('Mahindra', 'mahindra'),
            ('Maruti Suzuki', 'maruti-suzuki'), ('Hyundai', 'hyundai'), ('Brembo', 'brembo'),
        ]
        brand_objs = {}
        for name, slug in brands:
            brand_objs[slug] = Brand.objects.create(name=name, slug=slug)

        products = [
            ('Brake Pad Set Front', 'BP-F001', 'engine-parts', 'bosch', 2499, 1999, 50, 'Maruti', 'Swift', '2018-2022'),
            ('Oil Filter', 'OF-001', 'filters', 'bosch', 399, None, 200, 'Hyundai', 'i20', '2015-2020'),
            ('Air Filter', 'AF-001', 'filters', 'denso', 599, 499, 150, 'Maruti', 'Baleno', '2016-2021'),
            ('Spark Plug Set', 'SP-001', 'engine-parts', 'denso', 899, None, 100, 'Hyundai', 'Creta', '2017-2022'),
            ('Brake Disc Rotor', 'BD-001', 'brake-system', 'brembo', 3499, 2999, 30, 'Maruti', 'Swift', '2018-2022'),
            ('Shock Absorber Front', 'SA-F001', 'suspension', 'bosch', 4599, None, 25, 'Hyundai', 'Verna', '2017-2021'),
            ('Car Battery 45Ah', 'CB-045', 'electrical', 'bosch', 5499, 4999, 40, 'Universal', 'All', 'Universal'),
            ('Alternator', 'ALT-001', 'electrical', 'denso', 8999, 7999, 15, 'Maruti', 'Ertiga', '2015-2020'),
            ('Brake Fluid DOT4', 'BF-D4', 'brake-system', 'bosch', 299, None, 300, 'Universal', 'All', 'Universal'),
            ('Fuel Filter', 'FF-001', 'filters', 'mahindra', 699, None, 80, 'Mahindra', 'XUV500', '2016-2021'),
            ('Timing Belt', 'TB-001', 'engine-parts', 'denso', 1899, 1599, 45, 'Hyundai', 'i10', '2014-2019'),
            ('Clutch Plate', 'CP-001', 'engine-parts', 'bosch', 3299, None, 20, 'Maruti', 'Dzire', '2017-2022'),
        ]

        for name, sku, cat, brand, price, disc, stock, make, model, year in products:
            slug = sku.lower().replace(' ', '-')
            Product.objects.create(
                name=name, slug=slug, sku=sku,
                category=cat_objs[cat], brand=brand_objs[brand],
                description=f'High quality {name.lower()} for {make} {model}. OEM compatible.',
                price=price, discount_price=disc, stock=stock,
                vehicle_make=make, vehicle_model=model, vehicle_year=year,
                is_featured=disc is not None,
            )

        self.stdout.write(self.style.SUCCESS(
            f'Seeded: admin/admin123, customer/customer123, {len(products)} products'
        ))
