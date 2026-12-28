import os
from setuptools import setup
import jam

setup(
    name='jam.py-v7',
    version=jam.version(),
    url='https://github.com/jam-py-v7/jam-py-v7',
    author='Andrew Yushev',
    author_email='yushevaa@gmail.com',
    description=('Jam.py Application Builder is an event-driven framework \
        for the development of web database applications.'),
    license='BSD',
    python_requires = '>= 3.7',
    install_requires=[
        "Werkzeug>=3.1.8",
        "sqlalchemy",
        "esprima",
        "pyjsparser",
        "jsmin",
        "sqlparse",
        "standard-imghdr",
        "jinja2",
        "argon2-cffi",
        "python-magic; sys_platform != 'win32'",
        "python-magic-bin; sys_platform == 'win32'"
    ],
    packages=[
        'jam', 'jam.db', 'jam.admin', 'jam.secure_cookie'
    ],
    package_data={'jam': ['langs.sqlite', 'html/*.html', 'js/*.js', 'js/bs5/*.*', 'js/bs6/*.*',
        'js/modules_bs5/*.*', 'js/modules_bs6/**/*.*', 'js/min/**/*.*', 'js/min-maps/**/*.*', 
        'css/**/*.*',
        'css/*', 'css/bs5/*.*', 'css/bs5/fonts/*.*',
        'css/zebra_datepicker/**/*.*',
        'img/*.*', 'project/*.*', 'project/css/*.*', 'admin/builder_structure.info']},
    scripts=['jam/bin/jam-project.py', 'jam/bin/jam-secure-project.py'],
    classifiers=[
        'Development Status :: 2 - Pre-Alpha',
        'Environment :: Web Environment',
        'Intended Audience :: Developers',
        'License :: OSI Approved :: BSD License',
        'Operating System :: OS Independent',
        'Programming Language :: Python',
        'Programming Language :: JavaScript',
        'Topic :: Internet :: WWW/HTTP',
        'Topic :: Internet :: WWW/HTTP :: Dynamic Content',
        'Topic :: Software Development :: Libraries :: Application Frameworks',
        'Topic :: Software Development :: Libraries :: Python Modules',
        'Topic :: Database',
        'Topic :: Database :: Front-Ends'
    ],
    long_description=open('README.md', encoding="utf8").read(),
    long_description_content_type='text/markdown',       
)
