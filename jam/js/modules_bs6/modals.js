import consts from "./consts.js";
import * as bootstrap from 'bootstrap';

const z_index_base = 999,
    z_index_inc = 2;

class ModalForm {
    /*constructor(modal_forms, $form_content, options, item, form_type) {
        this.modal_forms = modal_forms;
        this.$form_content = $form_content;
        this.item = item;
        this.form_type = form_type;
        this.options = options;
        this.create_form();
    }*/
	constructor(modal_forms, $form_content, options, item, form_type) {
		this.modal_forms = modal_forms;
		this.$form_content = $form_content;
		this.item = item;
		this.form_type = form_type;
		this.options = options;
		this._hasDragged = false;
		this._cleanupDrag = null;
		this.create_form();
	}

    add_to_dom() {
		this.$active_element = $(':focus');
		
		this.$modal = $(
			'<dialog class="dialog dialog-scrollable dialog-slide-up jam-modal modal" data-bs-backdrop="static" data-bs-keyboard="false">' +
				'<div class="dialog-body modal-body" style="padding: 0"></div>' +
			'</dialog>'
		);
		
		this.$modal_body = this.$modal.find('.dialog-body').css('position', 'relative');
		// Set $modal_dialog to point to $modal directly so existing references keep working seamlessly
		this.$modal_dialog = this.$modal; 
		
		this.$modal_body.append(this.$form_content);
		$('body').append(this.$modal);

		if (this.options.width) {
			this.$modal.css('max-width', this.options.width);
		}
	}

	create_modal() {
        let self = this,
            form = this.$modal.get(0);

        // Bootstrap 6 Dialog instance
        this.form_object = bootstrap.Dialog.getOrCreateInstance(form);

        // PREVENT Native <dialog> escape cancel event from racing with Jam.py
        form.addEventListener('cancel', function(e) {
            e.preventDefault(); // Stop native HTML5 dialog auto-close
            e.stopPropagation();
            e.stopImmediatePropagation();
            if (window._jam_command_palette_open || window._jam_command_palette_closing || $('#jam-command-palette-modal').length > 0) {
                return false;
            }
            if (self.options.close_on_escape) {
                if (self.item) {
                    self.item._close_form(self.form_type);
                } else {
                    self.close_form();
                }
            }
        }, true);

        // Events updated from .bs.modal to .bs.dialog
        form.addEventListener('show.bs.dialog', function(event) {
            event.stopPropagation();
            self.layout();
            if (self.item) {
                try {
                    self.item._process_event(self.form_type, 'created');
                }
                finally {
                    self.item._set_form_options(self.$form_content, self.options, self.form_type);
                }
            }
            if (self.options.width) {
                self.$modal.css('max-width', self.options.width);
            }
            // Insert skeleton loader overlay into modal_body as a sibling to form_content
            if (!self.$modal_body.find('.jam-modal-skeleton').length) {
                const skeletonHtml = `
                    <div class="jam-modal-skeleton placeholder-wave">
                        <div class="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
                            <span class="placeholder col-4 h5 mb-0"></span>
                            <span class="placeholder col-1"></span>
                        </div>
                        <div class="mb-3"><span class="placeholder col-3 d-block mb-1"></span><span class="placeholder col-12" style="height: 2.5rem;"></span></div>
                        <div class="mb-3"><span class="placeholder col-3 d-block mb-1"></span><span class="placeholder col-12" style="height: 2.5rem;"></span></div>
                        <div class="mb-3"><span class="placeholder col-3 d-block mb-1"></span><span class="placeholder col-9" style="height: 2.5rem;"></span></div>
                        <div class="d-flex gap-2 mt-4 pt-2 border-top">
                            <span class="placeholder col-3 btn disabled" style="height: 2.25rem;"></span>
                            <span class="placeholder col-2 btn disabled" style="height: 2.25rem;"></span>
                        </div>
                    </div>
                `;
                self.$modal_body.prepend(skeletonHtml);
            }
            // Hide form content before modal becomes visible so that
            // on_edit_form_shown DOM mutations (width, visibility, etc.)
            // are applied before the first browser paint of the modal.
            self.$form_content.css('visibility', 'hidden');
        });

        form.addEventListener('shown.bs.dialog', function(event) {
            event.stopPropagation();

            self.layout();

            let z_index = z_index_base + self.modal_forms.stack.length * 2 * z_index_inc;
            self.$modal.css("z-index", z_index + z_index_inc);

            if (task.media === 0) {
                self.modal_forms.task._focus_element(self.$form_content);
            }
            if (self.$form_content.on_shown) {
                self.$form_content.on_shown();
            }
            if (self.item) {
                self.item._process_event(self.form_type, 'shown');
            }
            // Remove skeleton loader overlay and reveal form content.
            self.$modal_body.find('.jam-modal-skeleton').remove();
            self.$form_content.css('visibility', '');
        });

        form.addEventListener('hide.bs.dialog', function(event) {
            event.stopPropagation();
        });

        form.addEventListener('hidden.bs.dialog', function(event) {
            event.stopPropagation();
        });

        this.form_object.show();

        if (this.item) {
            this.item['modal_' + this.form_type + '_object'] = this;

            let key_suffix = this.item._key_suffix(this.form_type, this.options);
            this.$form_content.on("keydown." + key_suffix, function(e) {
                self.item._process_key_event(self.form_type, 'keydown', e);
            });
            this.$form_content.on("keyup." + key_suffix, function(e) {
                self.item._process_key_event(self.form_type, 'keyup', e);
            });
        }

        // Handle ESC key closing option cleanly
        this.$modal.on('keydown.modalform keyup.modalform', function(e) {
            if (e.which === 27) { // ESC key
                if (window._jam_command_palette_open || window._jam_command_palette_closing || $('#jam-command-palette-modal').length > 0) {
                    return;
                }
                // Only act on the top-most (active) modal in the stack
                if (self.modal_forms.active_modal_form !== self) {
                    return;
                }
                e.stopPropagation();
                e.stopImmediatePropagation();

                if (e.type === 'keyup' && self.options.close_on_escape) {
                    e.preventDefault();
                    if (self.item) {
                        self.item._close_form(self.form_type);
                    } else {
                        self.close_form();
                    }
                }
            }
        });

        this.$modal.on('keypress.modalform', function(e) {
            e.stopPropagation();
        });

        // Draggable dialog header logic
        /*let header = this.$modal.find('.form-header').get(0);
        let dragHandle = this.$modal.find('.form-header').get(0);

        if (header && dragHandle) {
            let modal = this.$modal.get(0),
                isDragging = false,
                offset = { x: 0, y: 0 };

            dragHandle.style.cursor = "grab";
            dragHandle.style.userSelect = "none";

            dragHandle.addEventListener('mousedown', function (e) {
                if (e.target.closest('button, a, input, select, textarea')) {
                    return;
                }

                isDragging = true;
                e.preventDefault();

                const rect = modal.getBoundingClientRect();

                offset = {
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top
                };

                modal.style.marginLeft = '0';
                modal.style.marginRight = '0';
                modal.style.left = (e.clientX - offset.x) + 'px';
                modal.style.top = (e.clientY - offset.y) + 'px';

                dragHandle.style.cursor = "grabbing";
            });

            document.addEventListener('mousemove', function (e) {
                if (!isDragging) return;
                modal.style.left = e.clientX - offset.x + 'px';
                modal.style.top = e.clientY - offset.y + 'px';
            });

            document.addEventListener('mouseup', function () {
                if (isDragging) {
                    isDragging = false;
                    dragHandle.style.cursor = "grab";
                }
            });
        }*/
		// In create_modal() (or inside shown.bs.dialog after _process_event):
		const modal = this.$modal.get(0);
		const dragHandle = modal.querySelector('.form-header');

		if (dragHandle) {
			let isDragging = false;
			let origin = { x: 0, y: 0 };
			let startRect = { left: 0, top: 0 };

			dragHandle.style.cursor = 'grab';
			dragHandle.style.userSelect = 'none';

			const onMouseDown = (e) => {
				if (e.button !== 0 || e.target.closest('button, a, input, select, textarea')) return;
				isDragging = true;
				self._hasDragged = true;
				e.preventDefault();

				const rect = modal.getBoundingClientRect();
				startRect = { left: rect.left, top: rect.top };
				origin = { x: e.clientX, y: e.clientY };

				modal.style.position = 'fixed';
				modal.style.inset = 'auto';
				modal.style.margin = '0';
				modal.style.transform = 'none';
				modal.style.left = `${startRect.left}px`;
				modal.style.top = `${startRect.top}px`;

				dragHandle.style.cursor = 'grabbing';
			};

			const onMouseMove = (e) => {
				if (!isDragging) return;
				const dx = e.clientX - origin.x;
				const dy = e.clientY - origin.y;
				const maxX = Math.max(0, window.innerWidth - modal.offsetWidth);
				const maxY = Math.max(0, window.innerHeight - modal.offsetHeight);

				const nextLeft = Math.min(Math.max(0, startRect.left + dx), maxX);
				const nextTop = Math.min(Math.max(0, startRect.top + dy), maxY);

				modal.style.left = `${nextLeft}px`;
				modal.style.top = `${nextTop}px`;
			};

			const onMouseUp = () => {
				if (!isDragging) return;
				isDragging = false;
				dragHandle.style.cursor = 'grab';
			};

			dragHandle.addEventListener('mousedown', onMouseDown);
			document.addEventListener('mousemove', onMouseMove);
			document.addEventListener('mouseup', onMouseUp);

			this._cleanupDrag = () => {
				dragHandle.removeEventListener('mousedown', onMouseDown);
				document.removeEventListener('mousemove', onMouseMove);
				document.removeEventListener('mouseup', onMouseUp);
			};
		}
    }

    create_form() {
        try {
            this.add_to_dom();
            this.create_modal();
        }
        catch (e) {
            console.error(e);
        }
    }

    close_form() {
        /*if (this.form_object) {
            try {
                this.form_object.hide();
            } catch (e) {}
        }
        this.$modal.off('.modalform');        
        this.modal_forms.destroy_modal_form(this);*/
		this._cleanupDrag?.();
		this._cleanupDrag = null;
		this._hasDragged = false;

		if (this.form_object) {
			try {
				this.form_object.hide();
			} catch (e) {}
		}

		this.$modal.off('.modalform');
		this.modal_forms.destroy_modal_form(this);
    }

    layout() {
        const winW = $(window).width();
        const isMobile = winW < 768;
        const optWidth = this.options.width;
        const pxWidth = this.modal_forms.task.px_size(optWidth);

        if (!isMobile && winW > pxWidth) {
            // Desktop: respect the configured width, center via margin:auto
            this.$modal_dialog.css({
                'max-width': optWidth,
                'width': optWidth,
                'margin-left': 'auto',
                'margin-right': 'auto'
            });
        } else {
            // Mobile / narrow viewport: fill width with small padding so buttons are always reachable
            this.$modal_dialog.css({
                'max-width': 'calc(100% - 1rem)',
                'width': 'calc(100% - 1rem)',
                'margin-left': '0.5rem',
                'margin-right': '0.5rem'
            });
        }

        // Ensure dialog body can scroll on mobile so footer buttons are reachable
        this.$modal.find('.dialog-body').css('overflow-y', isMobile ? 'auto' : '');
    }
}

class ModalForms {
    constructor(task) {
        let self = this;
        this.task = task;
        this.stack = [];

        let resize_timeout;
        $(window).on('resize.modalforms', function(){
            if (self.stack.length) {
                resize_timeout && clearTimeout(resize_timeout);
                resize_timeout = setTimeout(function(){
                    for (var i = 0; i < self.stack.length; i++){
                        self.stack[i].layout();
                    }
                }, 100);
            }
        });
    }

    get active_modal_form() {
        if (this.stack.length) {
            return this.stack[this.stack.length - 1];
        }
    }

    create_modal_form($form_content, options, item, form_type) {
        let modal_form = new ModalForm(this, $form_content, options, item, form_type);
        this.stack.push(modal_form);
        return modal_form;
    }

    destroy_modal_form(modal_form) {
        if (modal_form === this.active_modal_form) {
            modal_form.destroying = true;
            if (modal_form.item) {
                modal_form.item['modal_' + modal_form.form_type + '_object'] = undefined;
            }
            modal_form.form_object.hide();
            modal_form.$modal.remove();
			modal_form._cleanupDrag?.();
			modal_form._cleanupDrag = null;
			modal_form._hasDragged = false;
            
            if (modal_form.$active_element && modal_form.$active_element.length && document.body.contains(modal_form.$active_element.get(0))) {
                modal_form.$active_element.focus();
            }
            
            this.stack.pop();

            //bug fix
            if (this.stack.length === 0) {
                $('.modal-backdrop').remove();
                $('body').removeClass('modal-open').css({
                    overflow: '',
                    paddingRight: ''
                });
                $('html').removeClass('dialog-open');
                document.documentElement.classList.remove('dialog-open');
            }
        }
    }
}

export default ModalForms
