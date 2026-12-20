// Wu's floppy-eared dog, traced from her drawing, lying on the top edge of the main picture with
// its head on its front paws. Ears, head, paws and eyelids move on their own; eyes and head follow the mouse.
// Moods: idle (with little tricks: wink, tongue out, looking around, yawning...), petted (mouse
// stroking it: squinty smile), shy (mouse resting on it), excited (mouse moving close by),
// happy (clicked), pout (clicked 5 times fast), dizzy (mouse whirled around), sleepy / asleep
// (nothing happening for a while), surprised (woken up).
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const pet = document.createElement('div');
  pet.className = 'pet';
  pet.dataset.mood = 'idle';
  pet.dataset.trick = '';
  pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = `
    <div class="pet-shadow"></div>
    <svg class="pet-svg" viewBox="40 196 780 610">
<defs>
<filter id="pet-fuzz" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="pet-fur" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="1.6 .5" numOctaves="2" seed="5" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .55  0 0 0 0 .48  0 0 0 0 .66  0 0 0 .9 -.36" result="grain"/><feComposite in="grain" in2="d" operator="in" result="gi"/><feMerge><feMergeNode in="d"/><feMergeNode in="gi"/></feMerge></filter>
<radialGradient id="pet-soft" gradientUnits="userSpaceOnUse" cx="360" cy="230" r="620"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#fbf7fc"/><stop offset="1" stop-color="#e6d9ee"/></radialGradient>
</defs>
<g class="dog">
<g transform="translate(20 150)"><g class="pp p-pawL"><path class="fur" d="M305 613C292 610 284 604 276 592C267 577 264 564 264 542C265 510 270 504 298 503C311 502 324 504 331 507C336 509 346 519 350 524C356 535 357 538 360 547C365 560 365 575 360 586C357 594 347 606 341 609C330 615 317 616 305 613Z"/><path class="ink" d="M287 620C284 619 278 614 272 608C263 599 261 597 260 593C259 591 258 587 257 584C256 582 255 579 255 578C255 577 254 573 253 569C250 560 250 529 253 523C254 521 255 517 255 515C255 513 255 510 256 509L257 506L322 506L388 506L388 510L388 515L382 515C379 515 373 515 370 514C361 513 360 514 363 519C365 521 366 523 366 523C366 524 367 525 368 527C370 529 371 533 375 550C378 564 377 578 373 590C368 606 362 612 347 620L342 623L317 623C293 623 292 623 287 620ZM329 608C338 606 342 604 348 598C361 582 362 559 350 534C345 524 337 515 331 511C322 507 291 506 280 510C273 512 270 520 269 542C268 563 272 576 281 590C286 598 289 601 296 604C305 610 318 611 329 608Z"/></g></g>
<g transform="translate(848 150) scale(-1 1)"><g class="pp p-pawR"><path class="fur" d="M305 613C292 610 284 604 276 592C267 577 264 564 264 542C265 510 270 504 298 503C311 502 324 504 331 507C336 509 346 519 350 524C356 535 357 538 360 547C365 560 365 575 360 586C357 594 347 606 341 609C330 615 317 616 305 613Z"/><path class="ink" d="M287 620C284 619 278 614 272 608C263 599 261 597 260 593C259 591 258 587 257 584C256 582 255 579 255 578C255 577 254 573 253 569C250 560 250 529 253 523C254 521 255 517 255 515C255 513 255 510 256 509L257 506L322 506L388 506L388 510L388 515L382 515C379 515 373 515 370 514C361 513 360 514 363 519C365 521 366 523 366 523C366 524 367 525 368 527C370 529 371 533 375 550C378 564 377 578 373 590C368 606 362 612 347 620L342 623L317 623C293 623 292 623 287 620ZM329 608C338 606 342 604 348 598C361 582 362 559 350 534C345 524 337 515 331 511C322 507 291 506 280 510C273 512 270 520 269 542C268 563 272 576 281 590C286 598 289 601 296 604C305 610 318 611 329 608Z"/></g></g>
<g class="pet-tilt"><g transform="translate(0 160)">
<g class="pp p-head"><path class="fur" d="M261 509C261 509 262 508 262 506C263 505 264 503 264 500C264 497 264 496 260 493C255 489 249 487 243 487C239 487 231 485 218 480C214 479 210 478 209 478C209 478 204 476 200 474C171 461 167 458 163 451C162 449 160 446 158 445C157 444 155 440 153 436C150 430 150 429 149 413C149 398 149 396 151 392C152 390 153 388 153 386C153 385 154 382 155 379C157 376 158 372 159 370C160 368 161 365 163 364C164 363 166 359 168 357C169 355 172 351 174 349C178 344 179 341 176 339C174 337 176 336 190 335C197 334 203 333 204 333C206 333 210 324 217 308C223 294 229 282 230 280C231 278 243 264 256 248C269 233 279 220 279 219C279 219 248 200 210 177C166 151 140 135 139 133C138 132 137 128 137 125C137 120 137 119 142 115C144 112 149 109 151 107C154 106 161 102 166 98C185 86 202 80 216 78C220 78 225 77 228 76C235 73 274 73 282 76C289 79 301 79 308 76C312 75 317 74 321 74C324 74 329 73 332 72C335 71 341 70 345 70C349 69 355 68 358 67C365 65 476 65 483 67C486 68 491 69 500 70C509 70 515 71 519 72C522 73 527 74 531 74C536 74 541 75 544 76C547 77 552 78 554 78C557 79 562 80 565 81C570 83 573 83 589 83C606 83 608 83 613 85C616 86 620 87 624 87C628 87 633 88 637 90C641 91 645 92 646 92C647 92 650 93 652 94C654 95 656 96 658 96C660 96 675 103 700 115C709 119 717 123 719 124C721 125 723 126 723 126C723 126 687 146 643 170L562 214L562 220L562 228L606 285L650 342L677 357C701 371 705 372 709 372C713 372 714 372 716 375C717 377 720 381 721 383C724 387 725 389 725 392C725 395 726 398 726 400C728 405 728 417 726 420C726 421 725 425 725 428C725 436 711 461 706 461C706 461 703 463 700 465C697 467 689 471 682 475C666 482 664 484 664 488C665 491 671 496 682 502C684 503 688 505 690 507L693 510L477 510C358 510 261 510 261 509Z"/><path class="ink" d="M256 509C256 508 257 506 258 505C259 503 260 501 260 500C261 497 253 493 244 492C239 492 234 491 233 490C232 490 229 489 226 488C223 487 219 486 217 485C214 484 212 483 210 483C208 483 200 479 179 469C168 464 162 459 158 452C157 450 155 447 153 446C152 445 150 441 148 437L144 430L144 413C144 397 144 394 146 391C147 389 148 387 148 385C148 384 149 381 150 378C152 375 153 371 154 369C155 367 156 364 158 363C159 361 162 358 163 356C164 354 165 352 165 352C165 352 172 351 180 350L195 348L186 357C181 362 176 368 174 370C171 374 167 383 167 385C167 386 166 389 165 392C160 409 160 416 165 428C173 446 197 463 220 468C222 468 229 470 234 471C238 473 249 476 257 477C265 479 274 482 277 482C284 484 309 489 318 490C322 491 331 492 338 492C346 493 357 495 364 495C370 496 382 497 389 497L403 497L406 494C410 490 415 488 415 491C415 492 417 492 428 492L440 492L439 495L437 497L470 497C522 496 529 495 544 492C552 491 562 490 568 490C573 489 578 489 579 489C579 488 586 487 595 486C609 484 628 480 632 478C634 478 638 476 643 475C654 472 674 465 685 459C693 454 702 446 707 438C717 425 718 403 709 391L706 386L718 386L730 386L730 392C730 395 731 399 732 400C734 405 734 417 732 421C731 423 730 426 730 429C730 438 714 465 708 465C708 465 705 467 702 469C699 471 690 476 682 480L667 487L673 491C676 493 681 496 684 497C686 499 691 502 694 505L700 510L684 510C671 510 668 510 666 508C659 503 641 497 635 497C633 497 626 498 621 499C615 501 605 503 598 504C592 504 584 506 580 507C576 507 572 508 570 507C568 507 562 508 556 508C540 511 334 511 319 508C311 507 307 507 295 508C273 510 256 510 256 509ZM236 350C231 349 230 346 231 336C232 325 233 322 241 316L244 314L244 332L244 351L241 351C240 351 237 350 236 350ZM613 319C610 315 605 309 602 306C600 302 597 297 595 296C594 294 590 289 586 284C583 280 580 276 580 276C580 276 579 274 578 272C576 271 576 270 577 271C579 273 619 325 619 325C618 325 616 322 613 319ZM233 306C237 295 243 286 265 259C277 244 288 232 288 232C289 233 274 259 264 275L257 285L250 285L244 285L244 295L244 304L242 304C240 303 238 304 236 306L233 308L233 306ZM553 244C553 239 553 239 556 243L559 247L556 247C553 248 553 248 553 244ZM687 123C661 111 633 101 620 99C602 96 592 95 587 97C582 99 582 99 560 93C546 89 524 86 501 83C495 82 488 81 486 81C477 79 418 77 398 77C374 78 328 85 306 91C301 92 299 92 296 91C291 90 279 88 260 87C249 87 244 87 232 89C225 90 215 92 211 92C204 93 196 96 190 100C188 101 183 103 180 105C176 107 169 112 163 116C157 120 152 123 152 123C151 123 151 118 151 113C151 101 150 103 165 94C176 86 193 78 196 78C198 78 200 77 203 76C205 75 211 74 216 73C221 73 226 72 229 71C235 68 278 68 283 71C288 74 302 74 309 71C313 70 318 69 322 69C326 69 330 68 333 67C335 66 341 65 346 65C350 64 356 63 358 62C366 60 475 60 482 62C485 64 495 65 508 65C512 65 516 66 518 67C521 68 525 69 531 69C536 69 540 70 542 71C544 71 550 73 554 74C558 74 564 76 566 77C569 78 573 78 588 78C605 78 607 78 612 80C615 81 620 82 624 82C627 82 632 83 636 85C640 86 644 87 646 87C647 87 649 88 651 89C653 90 657 91 659 91C661 92 664 92 664 93C665 93 671 96 677 99C694 107 712 115 712 116C712 117 696 125 694 126C694 126 691 125 687 123Z"/>
<g class="pet-face">
<ellipse class="pet-cheek" cx="252" cy="452" rx="34" ry="17"/><ellipse class="pet-cheek" cx="592" cy="444" rx="34" ry="17"/>
<path class="ink" d="M384 453C379 451 379 451 379 445C378 440 378 440 382 438C390 433 400 440 396 448C395 450 389 455 388 454C388 454 386 453 384 453Z"/>
<g class="eyes eyes-lid"><g class="pet-look"><g class="eye-L"><path class="ink" d="M277 436C268 434 259 427 254 419C252 416 250 413 249 411C244 403 243 381 246 363C248 354 248 352 246 352C244 351 244 350 244 332L244 313L248 310C253 307 252 306 247 305L244 305L244 295L244 285L250 285C255 285 256 285 255 287C255 289 257 290 268 292C271 293 281 295 290 297C305 301 317 303 331 306C339 308 341 307 343 304C348 295 360 296 361 305C362 308 361 310 358 315C353 322 348 325 341 325C335 325 335 325 338 330C342 337 343 341 339 346C337 349 337 350 336 365C336 374 336 383 335 386C334 389 334 393 333 396C331 405 322 420 314 428C304 437 291 440 277 436Z"/><clipPath id="pet-clipL"><path d="M279 429C274 427 266 422 263 418C261 416 259 411 256 407L253 400L253 386C253 377 253 370 254 365C257 356 256 351 254 348C253 346 252 343 252 338C252 331 252 331 255 327C265 317 281 314 298 320C308 323 312 326 316 331C317 334 318 334 325 334C330 334 332 334 332 336C334 338 333 341 331 345C328 348 328 349 328 363C328 372 328 381 327 384C326 387 326 391 325 394C323 406 310 423 300 428C295 430 286 431 279 429Z"/></clipPath><g clip-path="url(#pet-clipL)"><rect class="pet-lid" x="243" y="171" width="97" height="166" rx="6"/></g></g><g class="eye-R"><path class="ink" d="M533 434C533 433 531 433 529 433C518 431 505 421 496 409C493 404 491 392 491 376C491 368 491 361 491 360C493 359 490 356 486 355C474 354 474 338 487 320C493 312 501 306 516 301C531 296 546 297 566 305C577 309 584 317 591 332C592 335 592 344 590 348C589 350 587 351 586 352C584 353 583 354 583 356C583 357 583 359 584 359C585 360 585 362 586 373C586 381 584 393 581 400C581 402 580 404 579 406C578 408 577 410 577 411C576 411 576 412 576 413C576 417 572 423 569 425C567 425 564 427 561 429C559 430 554 432 551 433C546 434 534 435 533 434Z"/><clipPath id="pet-clipR"><path d="M529 424C518 422 503 408 501 399C500 396 499 388 499 375C499 352 499 351 490 348C486 348 485 347 485 344C485 343 485 340 486 339C487 336 487 336 492 336C498 336 498 336 502 330C510 320 529 314 543 317C558 320 566 325 570 332L572 336L578 336L584 336L584 339C583 341 583 343 583 344C583 344 582 345 582 345C581 345 579 346 578 348C575 352 574 356 577 366C577 369 578 374 578 376C578 382 573 400 570 408C569 409 568 412 568 413C567 416 559 422 552 424C546 426 536 426 529 424Z"/></clipPath><g clip-path="url(#pet-clipR)"><rect class="pet-lid" x="477" y="176" width="114" height="163" rx="6"/></g></g></g><path class="ink" d="M454 282C449 281 446 278 446 273C446 266 446 266 450 264C453 262 454 262 457 263C463 266 469 264 484 254C507 239 521 234 546 230L552 230L552 224C552 220 553 224 553 233L553 248L546 248C534 249 525 252 509 260C501 265 492 269 489 271C476 280 463 284 454 282Z"/><path class="ln wink wink-L" d="M248 380q42-46 84 0"/><path class="ln wink wink-R" d="M492 374q43-46 86 0"/></g>
<g class="eyes eyes-happy"><path class="ln" d="M248 388q42-58 84 0M492 382q43-58 86 0"/></g>
<g class="eyes eyes-star"><g class="pet-look"><ellipse class="ink" cx="290" cy="372" rx="50" ry="62"/><ellipse class="ink" cx="535" cy="366" rx="50" ry="62"/><circle class="pet-glint" cx="306" cy="348" r="17"/><circle class="pet-glint" cx="272" cy="396" r="8"/><circle class="pet-glint" cx="551" cy="342" r="17"/><circle class="pet-glint" cx="517" cy="390" r="8"/></g></g>
<g class="eyes eyes-dizzy"><path class="ln" d="M290 372m-6 0a6 6 0 1 1 12 0a18 18 0 1 1-36 0a30 30 0 1 1 60 0a42 42 0 1 1-84 0M535 366m-6 0a6 6 0 1 1 12 0a18 18 0 1 1-36 0a30 30 0 1 1 60 0a42 42 0 1 1-84 0"/></g>
<g class="eyes eyes-pout"><path class="ln" d="M236 296l96 34M602 290l-96 34"/><ellipse class="ink" cx="292" cy="384" rx="34" ry="42"/><ellipse class="ink" cx="533" cy="378" rx="34" ry="42"/></g>
<g class="mouth mouth-smile"><path class="ink" d="M415 491C415 490 416 489 418 488C423 486 425 483 425 479C425 476 426 475 428 473L431 470L436 471C445 474 448 480 444 487L441 492L428 492C417 492 415 492 415 491Z"/></g>
<path class="mouth mouth-open" d="M413 470q22 36 44 0z"/>
<ellipse class="mouth mouth-o ink" cx="434" cy="476" rx="10" ry="12"/>
<path class="mouth mouth-wave ln" d="M406 480q8-10 16 0t16 0t16 0"/>
<path class="mouth mouth-pout ln" d="M418 484q16-18 32 0"/>
<g class="mouth mouth-tongue"><path class="tongue" d="M419 486q-5 44 18 45q23 1 18-45z"/><path class="ln" d="M408 482q14 10 28 0q14 10 28 0"/></g>
<ellipse class="mouth mouth-yawn" cx="434" cy="478" rx="18" ry="24"/>
</g>
<g class="pp p-earL"><path class="fur" d="M175 348C180 343 178 338 172 336C170 336 167 335 165 334C162 334 156 333 150 332C143 332 137 331 135 330C133 329 129 328 126 328C118 327 111 324 106 320C104 318 101 316 99 315C95 314 86 306 85 301C84 300 82 296 80 294C75 289 71 281 71 275C70 272 69 268 68 266C65 259 65 237 68 230C69 227 70 221 71 217C71 213 72 208 73 206C74 204 75 201 75 200C75 197 89 170 94 165C95 164 97 160 98 158C102 152 147 108 150 108C151 108 151 112 151 117L151 126L226 170C277 201 301 216 300 216C300 217 287 233 271 252C256 271 242 287 242 288C241 289 235 303 228 318C222 333 216 345 216 346C215 346 174 351 172 351C172 351 173 350 175 348Z"/><path class="ink" d="M167 349C168 348 171 345 172 344L174 342L170 341C168 341 165 340 164 339C163 338 157 338 150 337C141 337 137 336 134 335C132 334 129 333 126 333C121 333 109 328 104 324C102 322 99 320 97 319C93 318 81 307 80 302C79 301 77 297 75 295C70 290 66 282 66 276C65 273 64 269 63 267C60 260 60 236 63 229C64 226 65 220 66 216C66 212 67 207 68 205C69 203 70 200 70 199C70 196 84 169 89 164C90 163 92 159 93 157C96 153 120 129 140 110C144 106 149 103 150 103C151 103 151 108 151 113L151 124L143 132C138 136 132 142 129 144C120 151 114 158 109 167C106 172 102 177 100 180C86 198 79 223 80 254L80 268L85 278C92 291 107 306 119 312C133 319 162 324 176 323C186 321 197 315 208 304C214 297 218 294 221 294C227 292 248 268 256 253C263 239 270 228 274 225C277 222 282 223 285 226C289 229 288 231 264 261C243 287 241 289 237 298C233 306 232 309 229 311C224 314 216 322 206 335C201 341 196 346 196 347C195 348 190 349 182 350C175 351 168 351 167 352L164 352L167 349Z"/></g><g class="pp p-earR"><path class="fur" d="M670 370L640 353L594 293L548 233L548 219L548 205L627 163C670 139 706 120 707 119C708 119 714 121 723 126C737 133 738 133 748 143C753 149 758 154 758 155C758 155 761 159 764 163C767 166 771 171 772 174C774 176 777 182 779 186C781 191 784 197 785 199C785 202 787 206 787 208C788 209 789 214 790 218C790 221 791 226 792 228C795 236 796 274 792 282C791 284 790 288 790 291C789 296 787 302 782 311C776 323 775 325 766 334C760 340 755 345 752 346C750 347 746 349 744 351C742 352 738 353 736 354C733 355 728 356 726 357C723 358 719 359 717 359C710 361 708 365 713 371C714 373 717 377 719 380C721 383 723 385 723 385C723 386 718 386 712 386L700 386L670 370Z"/><path class="ink" d="M702 382C700 380 697 376 695 373C691 368 684 363 680 363C671 363 653 355 641 347C631 339 624 332 601 302C570 261 569 260 564 251C563 249 561 247 561 247C560 247 558 245 556 243C553 239 553 239 553 229L553 218L557 216C561 214 561 214 564 215C568 217 569 218 572 225C574 231 588 255 596 265C599 269 604 275 607 279C614 289 616 292 628 307C640 321 640 321 652 330C669 344 674 346 698 346C730 346 739 343 758 324C768 314 775 301 779 284C781 274 781 241 779 228C775 205 762 181 741 157C734 149 719 138 705 132C700 129 695 126 695 126C696 126 700 123 705 121L713 116L726 122C739 129 740 129 750 140C756 146 762 152 763 154C764 155 767 159 770 162C773 165 776 170 777 173C779 175 782 181 784 185C786 190 789 196 790 198C790 201 792 205 792 206C793 208 794 213 795 216C795 220 796 225 797 227C800 235 801 275 797 283C796 285 795 289 795 292C794 297 792 303 787 313C780 326 780 327 769 337C759 347 757 349 743 356C741 357 737 358 734 359C732 360 727 361 725 362C722 363 719 364 717 364C713 364 713 365 717 369C719 371 720 373 720 374C721 375 722 377 724 379C725 380 727 383 728 384L729 386L717 386L705 386L702 382Z"/></g>
</g>
</g></g>
</g>
</svg>
    <div class="pet-zzz"><span>z</span><span>z</span><span>Z</span></div>`;
  document.body.appendChild(pet);

  const tilt = pet.querySelector('.pet-tilt');
  let turn = 0;
  const looks = pet.querySelectorAll('.pet-look');

  const W = () => pet.offsetWidth || 96;
  const Hh = () => pet.offsetHeight || 75;
  let x = innerWidth - 60, y = 48;
  let px = -1, py = -1;               // last pointer position (-1 = none yet)
  let lastMove = -1e9;                // last time the pointer moved
  let lastActivity = performance.now();
  let pointerSpeed = 0, whirl = 0;
  let mood = 'idle', moodUntil = 0;
  let clicks = [];
  let rub = 0, lastRub = -1e9;        // how much the mouse has stroked it
  // Little things it does on its own while lying there.
  const TRICKS = ['winkL', 'winkR', 'blep', 'look', 'yawn', 'ear', 'peek', 'wave', 'goofy', 'tilt'];
  const TRICK_MS = { winkL: 1300, winkR: 1300, blep: 1800, look: 2400, yawn: 2200, ear: 1600, peek: 1700, wave: 1600, goofy: 1800, tilt: 1800 };
  let trick = '', trickUntil = 0, nextTrick = performance.now() + 2500;
  let lastTrick = '';
  let blinkAt = performance.now() + 2500;

  const setMood = (next, ms = 0) => {
    if (mood !== next) { mood = next; pet.dataset.mood = next; }
    moodUntil = ms ? performance.now() + ms : 0;
  };
  const locked = (now) => moodUntil && now < moodUntil;
  const asleep = () => mood === 'sleepy' || mood === 'asleep';

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    const dt = Math.max(16, now - lastMove);
    const d = px < 0 ? 0 : Math.hypot(e.clientX - px, e.clientY - py);
    pointerSpeed = pointerSpeed * .8 + (d / dt * 1000) * .2;
    px = e.clientX; py = e.clientY;
    if (e.target.closest && e.target.closest('.pet')) { rub += d; lastRub = now; }
    if (d > 2) {
      if (asleep()) setMood('surprised', 800);
      lastMove = lastActivity = now;
    }
  }, { passive: true });

  // On phones a tap anywhere wakes it and it looks that way.
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    px = e.clientX; py = e.clientY;
    if (asleep()) setMood('surprised', 800);
    lastMove = lastActivity = performance.now();
  }, { passive: true });

  const burst = (kind, n) => {
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      s.className = 'pet-spark';
      s.textContent = kind === 'heart' ? '♡' : kind === 'puff' ? '💢' : '✦';
      const a = Math.PI * (.55 + Math.random() * .4);
      const r = 34 + Math.random() * 30;
      s.style.left = `${x}px`;
      s.style.top = `${y + Hh() * .1}px`;
      s.style.setProperty('--dx', `${Math.cos(a) * r}px`);
      s.style.setProperty('--dy', `${Math.sin(a) * r}px`);
      s.style.animationDelay = `${i * 60}ms`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1400 + i * 60);
    }
  };

  pet.addEventListener('click', (e) => {
    e.stopPropagation();
    const now = performance.now();
    lastActivity = now;
    clicks = clicks.filter((t) => now - t < 2200).concat(now);
    if (clicks.length >= 5) {
      clicks = [];
      setMood('pout', 2200);
      burst('puff', 1);
    } else {
      setMood('happy', 1100);
      burst(Math.random() < .6 ? 'heart' : 'star', 3);
    }
  });

  let edge = { top: 0, right: innerWidth, width: innerWidth }, edgeAt = 0;
  const findEdge = () => {
    const stage = document.querySelector('.page:not([hidden]) .stage');
    const r = stage && stage.getBoundingClientRect();
    return r && r.width ? { top: r.top, right: r.right, width: r.width } : { top: 0, right: innerWidth, width: innerWidth };
  };
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    const w = W(), h = Hh();
    // It lies on the top edge of the main picture, near its right end, chin on the edge.
    // When the picture reaches the top of the window there is no room above it, so it rests
    // just inside instead.
    if (now > edgeAt) { edge = findEdge(); edgeAt = now + 400; }
    x = edge.right - w * .5 - Math.max(16, edge.width * .06);
    // Chin on the edge (77% down the drawing), paws hanging over it onto the picture.
    const chin = h * .77;
    y = Math.max(edge.top, chin + 2) - chin + h / 2;

    pointerSpeed *= Math.pow(.02, dt);
    whirl = pointerSpeed > 2600 ? whirl + dt : Math.max(0, whirl - dt * 2);
    const near = px >= 0 && Math.abs(px - x) < w * .5 && Math.abs(py - y) < h * .5;
    const close = px >= 0 && Math.hypot(px - x, py - y) < 190;
    const watching = px >= 0 && now - lastMove < 1500;
    const idleFor = now - lastActivity;

    rub *= Math.pow(.25, dt);
    if (!locked(now)) {
      if (whirl > .7) { setMood('dizzy', 1800); whirl = 0; }
      else if (near && rub > 50 && now - lastRub < 700) setMood('petted', 900);
      else if (idleFor > 70000) setMood('asleep');
      else if (idleFor > 40000) setMood('sleepy');
      else if (near) setMood('shy');
      else if (close && watching) setMood('excited');
      else setMood('idle');
    }

    // Every few seconds, while nothing else is going on, do a little trick.
    if (trick && now > trickUntil) { trick = ''; pet.dataset.trick = ''; nextTrick = now + 2000 + Math.random() * 3500; }
    if (mood !== 'idle' && trick) { trick = ''; pet.dataset.trick = ''; nextTrick = now + 3000; }
    if (!trick && mood === 'idle' && now > nextTrick) {
      do trick = TRICKS[Math.floor(Math.random() * TRICKS.length)]; while (trick === lastTrick);
      lastTrick = trick;
      pet.dataset.trick = trick;
      trickUntil = now + TRICK_MS[trick];
    }

    if (now > blinkAt) {
      pet.classList.add('is-blinking');
      setTimeout(() => pet.classList.remove('is-blinking'), 150);
      blinkAt = now + 2400 + Math.random() * 3200;
    }

    // Eyes and head turn toward the pointer.
    const lx = px < 0 ? 0 : Math.max(-1, Math.min(1, (px - x) / 300));
    const ly = px < 0 ? 0 : Math.max(-1, Math.min(1, (py - y) / 300));
    looks.forEach((g) => g.setAttribute('transform', `translate(${(lx * 12).toFixed(1)} ${(ly * 8).toFixed(1)})`));
    turn += ((asleep() ? 0 : lx * -5) - turn) * Math.min(1, dt * 4);
    tilt.setAttribute('transform', `rotate(${turn.toFixed(2)} 430 665)`);

    pet.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();
