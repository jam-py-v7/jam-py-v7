import os

path = r'C:\jam_projects\jam_v7_env\Lib\site-packages\jam\js\modules_bs6\task.js'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Let's restore from git or rewrite _create_menu_item cleanly
correct_method = '''		_create_menu_item(menu_item, parent, options) {
			if (menu_item.items && menu_item.items.length) {
				if (menu_item.items.length === 1 && !options.create_group_for_single_item) {
					this._create_menu_item(menu_item.items[0], parent, options);
				} else {
					let li, container;

					if (parent.hasClass('menu')) {
						// Nested menu item (Submenu in BS6)
						li = $(
							'<div class="submenu">' +
							'<button class="menu-item" type="button" data-bs-toggle="menu" data-bs-placement="end-start">' +
							menu_item.caption +
							'</button>' +
							'</div>'
						);
						container = $('<div class="menu"></div>');
					} else {
						// Top-level navbar dropdown menu
						li = $(
							'<li class="nav-item">' +
							'<button class="nav-link" type="button" data-bs-toggle="menu" aria-expanded="false">' +
							menu_item.caption +
							'</button></li>'
						);
						container = $('<div class="menu"></div>');
					}

					parent.append(li);
					li.append(container);

					for (let i = 0; i < menu_item.items.length; i++) {
						this._create_menu_item(menu_item.items[i], container, options);
					}
				}
			} else {
				if (menu_item.caption) {
					if (parent.hasClass('menu')) {
						parent.append(
							$('<a class="menu-item" href="#" data-bs-auto-close="outside">' + menu_item.caption + '</a>')
								.data('action', menu_item.action)
						);
					} else {
						parent.append(
							$('<li class="nav-item">')
								.append(
									$('<a class="nav-link" href="#">' + menu_item.caption + '</a>')
										.data('action', menu_item.action)
								)
						);
					}
				} else {
					parent.append($('<hr class="menu-divider">'));
				}
			}
		}'''

# Find start of _create_menu_item and end of _create_menu_item
start_idx = content.find('\n\t\t_create_menu_item(menu_item, parent, options) {')
if start_idx == -1:
    start_idx = content.find('\n\t_create_menu_item(menu_item, parent, options) {')

# Let's find where view_form_created or next method starts
end_idx = content.find('\n    view_form_created(item) {')
if end_idx == -1:
    end_idx = content.find('\n    _focusable_elements')

print("Indices:", start_idx, end_idx)
if start_idx != -1 and end_idx != -1:
    new_content = content[:start_idx] + '\n' + correct_method + content[end_idx:]
    with open(path, 'w', encoding='utf-8', newline='') as f:
        f.write(new_content)
    print("Successfully replaced _create_menu_item cleanly!")
else:
    print("Could not find start/end indices")
